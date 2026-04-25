import React, { useEffect, useState } from 'react'
import SignIn from '../../components/client/Home/SignIn'
import PhotoGallery from './../../components/client/Home/PhotoGallery';
import Parallax from '../../components/client/Home/Parallax';
import Why from '../../components/client/Home/Why';
import StudentSlider from '../../components/client/Home/StudentSlider';
import Partners from '../../components/client/Home/Partners';
import DiscountedCourses from '../../components/client/Home/DiscountedCourses';
import { getFromLocalStorage } from '../../utils/storage';

const Home = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
}, []);

  const [users,setUsers]=useState([])
  const getUsers=()=>{
    fetch('http://localhost:8080/users')
    .then(res=>res.json())
    .then(allusers=>setUsers(allusers))
  }
  useEffect(()=>{getUsers()},[])

  const [isLogin, setIsLogin] = useState(getFromLocalStorage('isLogin') === 'true');

  useEffect(() => {
    const handleLoginChange = () => {
      setIsLogin(getFromLocalStorage('isLogin') === 'true');
    };
    window.addEventListener('loginSuccess', handleLoginChange);
    window.addEventListener('logoutSuccess', handleLoginChange);
    return () => {
      window.removeEventListener('loginSuccess', handleLoginChange);
      window.removeEventListener('logoutSuccess', handleLoginChange);
    };
  }, []);

  return (
<>
{!isLogin && <SignIn users={users} setUsers={setUsers}/>}
{isLogin && <StudentSlider />}
<Partners />
<DiscountedCourses />
<PhotoGallery/>
<Parallax/>
<Why/>
</>  )
}

export default Home