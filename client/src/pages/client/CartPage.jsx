import React, { useEffect, useState } from 'react';
import './Cart.css';
import { IoIosTrash } from 'react-icons/io';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { useTranslation } from 'react-i18next';
import Toast, { useToast } from '../../components/client/Toast';
import { useNavigate } from 'react-router-dom';
import StripePaymentForm from '../../components/client/StripePaymentForm';

import { getFromLocalStorage, saveToLocalStorage } from '../../utils/storage';

// Initialize Stripe with the public key
const stripePromise = loadStripe('pk_test_51T8NMvIYoLu8uyy8tQjrEZO0ZNP5P7vYC3C2WoyiUCS2rMJielPQgCHJ2Ys8EmpaQmBukthGgOdGawAIJGo7aK0L00kR6wYloU');

const dispatchUserUpdate = (updatedUser) => {
  window.dispatchEvent(new CustomEvent('userStateChanged', { detail: { user: updatedUser } }));
};

const CartPage = () => {
  const { t, i18n } = useTranslation();
  const { toasts, showToast, removeToast } = useToast();
  const navigate = useNavigate();
  const timestamp = new Date().toLocaleString();
  const itemsPerPage = 5; // Number of items to display per page

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [cart, setCart] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [clientSecret, setClientSecret] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);

  useEffect(() => {
    const loggedInUser = getFromLocalStorage('loggedInUser');
    const userLoggedIn = loggedInUser && getFromLocalStorage('isLogin') === 'true';

    if (userLoggedIn && loggedInUser.cart) {
      // Fetch fresh data for all courses to ensure prices are up to date
      fetch('http://localhost:8080/courses')
        .then(res => res.json())
        .then(allCourses => {
          const freshCart = {};
          const cartArray = [];
          
          Object.entries(loggedInUser.cart).forEach(([id, cartItem]) => {
            const freshCourse = allCourses.find(c => c._id === id);
            if (freshCourse) {
              // Update with fresh data while keeping the local count
              const updatedItem = { ...freshCourse, id, count: cartItem.count };
              freshCart[id] = updatedItem;
              cartArray.push(updatedItem);
            }
          });

          setCart(cartArray);
          // Sync back to localStorage so other pages also see the fresh price
          loggedInUser.cart = freshCart;
          saveToLocalStorage('loggedInUser', loggedInUser);
          window.dispatchEvent(new Event('cartUpdated'));
        })
        .catch(err => {
          console.error('Error fetching fresh course data:', err);
          // Fallback to local data if fetch fails
          const cartArray = Object.entries(loggedInUser.cart).map(([id, cartItem]) => ({ id, ...cartItem }));
          setCart(cartArray);
        });
    } else {
      setCart([]);
    }

    setIsLoggedIn(userLoggedIn);
    setLoading(false);
    const handleSync = (e) => {
      if (e.detail?.user) {
        setIsLoggedIn(true);
        setLoggedInUser(e.detail.user);
        const cartItems = Object.entries(e.detail.user.cart || {}).map(([id, item]) => ({ id, ...item }));
        setCart(cartItems);
      } else {
        setIsLoggedIn(false);
        setLoggedInUser(null);
        setCart([]);
      }
    };
    
    // Initial user setup
    const user = getFromLocalStorage('loggedInUser');
    if (user) setLoggedInUser(user);

    window.addEventListener('userStateChanged', handleSync);
    return () => {
      window.removeEventListener('userStateChanged', handleSync);
    };
  }, []); // Empty dependency array to run the effect only once

  const removeFromCart = (id) => {
    const loggedInUser = getFromLocalStorage('loggedInUser');
    const updatedCart = { ...loggedInUser.cart };
    delete updatedCart[id];
    loggedInUser.cart = updatedCart;
    saveToLocalStorage('loggedInUser', loggedInUser);
    const updatedCartArray = Object.entries(updatedCart).map(([id, cartItem]) => ({ id, ...cartItem }));
    setCart(updatedCartArray);
    showToast(t('cart.removed', { defaultValue: 'Səbətdən silindi' }), 'remove', '🗑️');
    dispatchUserUpdate(loggedInUser);
    fetch(`http://localhost:8080/users/${loggedInUser._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cart: updatedCart }),
    })
    .then(res => res.ok ? res.json() : Promise.reject('Sync failed'))
    .catch(err => console.error('Error syncing cart:', err));
  };

  const syncCartWithServer = (updatedCartArray) => {
    const loggedInUser = getFromLocalStorage('loggedInUser');
    const cartObj = {};
    updatedCartArray.forEach(item => {
      cartObj[item.id] = { ...item };
    });
    loggedInUser.cart = cartObj;
    saveToLocalStorage('loggedInUser', loggedInUser);
    
    fetch(`http://localhost:8080/users/${loggedInUser._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cart: cartObj }),
    })
    .then(res => res.ok ? res.json() : Promise.reject('Sync failed'))
    .catch(err => console.error('Error syncing cart:', err));
  };

  const incrementCount = (id) => {
    const updatedCart = [...cart];
    const index = updatedCart.findIndex(item => item.id === id);
    if (index !== -1) {
      updatedCart[index].count += 1;
      setCart(updatedCart);
      syncCartWithServer(updatedCart);
    }
  };

  const decrementCount = (id) => {
    const updatedCart = [...cart];
    const index = updatedCart.findIndex(item => item.id === id);
    if (index !== -1 && updatedCart[index].count > 1) {
      updatedCart[index].count -= 1;
      setCart(updatedCart);
      syncCartWithServer(updatedCart);
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => {
      const effectivePrice = item.salePrice || item.price;
      return total + (effectivePrice * item.count);
    }, 0);
  };

  const handleToken = async (paymentIntent) => {
    const { id } = paymentIntent;
    const totalPrice = getTotalPrice();
    const randomReceiptCode = Math.floor(100000 + Math.random() * 900000);
    
    // Store detailed item info for the receipt
    const receiptItems = cart.map(item => ({
      title: item.title,
      count: item.count,
      total: (item.salePrice || item.price) * item.count
    }));
    
    // Assuming we want to register each item in the cart as a separate purchase for tracking
    // or just the whole transaction. The user asked to see "which course" user bought.
    // If multiple courses, we loop through them.
    
    try {
      // Create all purchase records in parallel for maximum speed
      const purchasePromises = cart.map(item => {
        const purchaseData = {
          userId: loggedInUser._id,
          userEmail: loggedInUser.email,
          userName: loggedInUser.username,
          courseId: item.id,
          courseTitle: item.title,
          price: (item.salePrice || item.price) * item.count,
          count: item.count,
          code: `#${randomReceiptCode}`
        };

        return fetch(`http://localhost:8080/purchases`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(purchaseData)
        });
      });

      const purchaseResponses = await Promise.all(purchasePromises);
      const allSuccessful = purchaseResponses.every(res => res.ok);

      if (!allSuccessful) {
        throw new Error('Some purchases failed to save');
      }

      setShowPayment(false); // Hide the stripe element after success

      // Clear cart on server and local
      const updatedUser = { ...loggedInUser, cart: {} };
      saveToLocalStorage('loggedInUser', updatedUser);
      setCart([]);
      
      await fetch(`http://localhost:8080/users/${loggedInUser._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart: {} }),
      }).then(res => res.ok ? res.json() : Promise.reject('Sync failed'));
      
      dispatchUserUpdate(updatedUser);
      
      // Navigate directly to profile
      navigate('/profile', { state: { purchaseSuccess: true } });

    } catch (error) {
      console.error('Purchase error:', error);
      showToast(t('cart.purchaseError', { defaultValue: 'Ödəniş zamanı xəta baş verdi.' }), 'error', '❌');
    }
  };

  const totalPages = Math.ceil(cart.length / itemsPerPage); // Calculate total number of pages

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = cart.slice(indexOfFirstItem, indexOfLastItem);

  if (loading) {
    return <div className="loading-container" style={{height:'100vh', display:'flex', alignItems:'center', justifyContent:'center'}}>Loading...</div>;
  }

  if (!isLoggedIn) {
    return (
      <div className="cart-container-main">
        <div className='cartTit'>
          <h1>{t('cart.title')}</h1>
        </div>
        <div className="container">
          <div className="empty-state">
            <div className="empty-message-card">
              <p>{t('cart.notLoggedIn')}</p>
            </div>
            <button className="browse-courses-btn" onClick={() => navigate('/')}>
              {t('welcome.logIn', { defaultValue: 'Daxil Ol' })}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container-main">
      <div className='cartTit'>
        <h1>{t('cart.title')}</h1>
      </div>
      
      <div className="container">
        {currentItems.length > 0 ? (
          <div className="cart-content-wrapper">
            {/* Left Column: Items */}
            <div className="cart-items-list">
              {currentItems.map(cartItem => (
                <div key={cartItem.id} className="cart-item-card">
                  <img src={cartItem.img} alt={cartItem.title} className="cart-item-img" />
                  
                  <div className="cart-item-details">
                    <h3 className="cart-item-title">{typeof cartItem.title === 'object' ? (cartItem.title[i18n.language] || cartItem.title.az || cartItem.title.en || "") : cartItem.title}</h3>
                    <div className="cart-item-price-wrap">
                      {cartItem.salePrice ? (
                        <>
                          <span className="cart-item-old-price">${cartItem.price}</span>
                          <span className="cart-item-price">${cartItem.salePrice}</span>
                        </>
                      ) : (
                        <span className="cart-item-price">${cartItem.price}</span>
                      )}
                      <div className="cart-item-total-price">
                        {t('cart.total', { defaultValue: 'Cəmi' })}: ${(cartItem.salePrice || cartItem.price) * cartItem.count}$
                      </div>
                    </div>
                  </div>

                  <div className="cart-item-actions">
                    <div className="cart-qty-controls">
                      <button className="qty-btn" onClick={() => decrementCount(cartItem.id)}>-</button>
                      <span className="qty-num">{cartItem.count}</span>
                      <button className="qty-btn" onClick={() => incrementCount(cartItem.id)}>+</button>
                    </div>
                    
                    <button className='cart-item-remove' onClick={() => removeFromCart(cartItem.id)}>
                      <IoIosTrash />
                    </button>
                  </div>
                </div>
              ))}

              <div className="pagination-modern">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button 
                    key={i} 
                    onClick={() => paginate(i + 1)} 
                    className={currentPage === i + 1 ? 'active' : null}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Summary */}
            <div className="cart-summary-sidebar">
              <div className="summary-card">
                <h2>{t('cart.paymentInfo.title', { defaultValue: 'Yekun' })}</h2>
                
                <div className="summary-row">
                  <span>{t('cart.item', { defaultValue: 'Məhsul' })}</span>
                  <span>{cart.length}</span>
                </div>
                
                <div className="summary-row">
                  <span>{t('cart.quantity', { defaultValue: 'Ümumi say' })}</span>
                  <span>{cart.reduce((acc, item) => acc + item.count, 0)}</span>
                </div>

                <div className="summary-total">
                  <span className="total-label">{t('cart.total')}</span>
                  <span className="total-amount">${getTotalPrice()}</span>
                </div>

                <div className="pay-button-wrap">
                  {!showPayment ? (
                    <button onClick={async () => {
                      if (!loggedInUser?.phone) {
                        return showToast(t('cart.completeProfileNote', { defaultValue: 'Zəhmət olmasa, ödənişdən öncə profildə telefon məlumatlarını tamamlayın!' }), 'error', '👤');
                      }
                      setLoading(true);
                      try {
                        const res = await fetch('http://localhost:8080/create-payment-intent', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            amount: getTotalPrice(),
                            currency: 'usd',
                            metadata: { userId: loggedInUser._id, count: cart.length }
                          })
                        });
                        const data = await res.json();
                        if (data.clientSecret) {
                          setClientSecret(data.clientSecret);
                          setShowPayment(true);
                        } else {
                          showToast(t('cart.purchaseError'), 'error', '❌');
                        }
                      } catch (err) {
                        showToast(t('cart.purchaseError'), 'error', '❌');
                      } finally {
                        setLoading(false);
                      }
                    }}>
                      {t('cart.proceedToPayment', { defaultValue: 'Ödənişə keç' })}
                    </button>
                  ) : (
                    clientSecret && (
                      <Elements stripe={stripePromise} options={{ clientSecret, locale: i18n.language }}>
                        <div className="payment-form-container">
                          <StripePaymentForm 
                            totalAmount={getTotalPrice()}
                            userData={loggedInUser}
                            onSuccess={handleToken}
                            onError={(msg) => showToast(msg, 'error', '❌')}
                          />
                          <button className="cancel-pay-btn" onClick={() => setShowPayment(false)}>
                            {t('common.cancel', { defaultValue: 'Ləğv et' })}
                          </button>
                        </div>
                      </Elements>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-message-card">
              <p>{t('cart.empty')}</p>
            </div>
            <button className="browse-courses-btn" onClick={() => navigate('/courses')}>
              {t('cart.browseCourses', { defaultValue: 'Kurslara bax' })}
            </button>
          </div>
        )}
      </div>

      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default CartPage;
