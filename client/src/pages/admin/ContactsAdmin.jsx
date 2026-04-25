import React, { useState, useEffect } from 'react';
import './CSS-S-Admin/Admin.css'
import { useTranslation } from 'react-i18next';
import { FaTrashAlt } from 'react-icons/fa';
import ConfirmModal from '../../components/client/ConfirmModal';
const ContactsAdmin = () => {
  const { t } = useTranslation();
  const [contacts, setContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const showToast = (message, type = 'success') => {
    window.dispatchEvent(new CustomEvent('showAdminToast', { 
        detail: { message, type } 
    }));
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await fetch('http://localhost:8080/contacts');
      if (response.ok) {
        const data = await response.json();
        setContacts(data);
      } else {
        console.error('Failed to fetch contacts');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  // Delete confirmation states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [contactToDelete, setContactToDelete] = useState(null);

  const handleDeleteContact = (contact) => {
    setContactToDelete(contact);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!contactToDelete) return;
    try {
      const response = await fetch(`http://localhost:8080/contacts/${contactToDelete._id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchContacts();
        setShowDeleteModal(false);
        setContactToDelete(null);
        showToast(t('admin.deletedSuccess'));
      } else {
        console.error('Failed to delete contact');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

    const filteredContacts = contacts.filter(contact => 
        contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.message.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const [selectedContact, setSelectedContact] = useState(null);

    return (
        <div id='admin'>
            <div className="admin-header">
                <div>
                    <h2>{t('admin.contacts')} {t('admin.panel')}</h2>
                    <p>Gələn müraciətləri və əlaqə məlumatlarını idarə edin.</p>
                </div>
            </div>

            <div className="admin-search-filter" style={{ marginBottom: '20px', background: 'white', padding: '15px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                <input 
                    type="text" 
                    placeholder={t('admin.searchContact') || 'Əlaqələrdə axtar...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '12px 20px', borderRadius: '8px', border: '1.5px solid #eee', fontSize: '15px', outline: 'none' }}
                />
            </div>

            <div className="admin-table-card">
                <table>
                    <thead>
                        <tr>
                            <th>{t('admin.name')}</th>
                            <th>{t('admin.lastName')}</th>
                            <th>{t('admin.email')}</th>
                            <th>{t('admin.phone')}</th>
                            <th>{t('admin.message')}</th>
                            <th>{t('admin.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredContacts.map((contact) => (
                            <tr key={contact._id}>
                                <td>{contact.name}</td>
                                <td>{contact.lastName}</td>
                                <td>
                                    <a href={`mailto:${contact.email}`} title="E-poçt göndər">
                                        {contact.email}
                                    </a>
                                </td>
                                <td>
                                    {contact.phone ? (
                                        <a href={`tel:${contact.phone}`} title="Zəng et">
                                            {contact.phone}
                                        </a>
                                    ) : '-'}
                                </td>
                                <td 
                                    className="course-desc-click"
                                    onClick={() => setSelectedContact(contact)}
                                    style={{maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}
                                    title={t('admin.viewMessage') || 'Mesajın tamamını gör'}
                                >
                                    {contact.message}
                                </td>
                                <td>
                                    <div className="action-btns">
                                        <button className="btn-delete" style={{width: '100%'}} onClick={() => handleDeleteContact(contact)} title={t('admin.delete')}><FaTrashAlt /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Contact Details Modal */}
            {selectedContact && (
                <div className="admin-modal-overlay" onClick={() => setSelectedContact(null)}>
                    <div className="admin-modal-content" onClick={e => e.stopPropagation()}>
                        <button className="modal-close-btn" onClick={() => setSelectedContact(null)}>✕</button>
                        <div className="course-detail-card">
                            <div className="course-detail-info" style={{padding: '10px'}}>
                                <h2>{selectedContact.name} {selectedContact.lastName}</h2>
                                <p className="course-id">ID: {selectedContact._id}</p>
                                
                                <div className="detail-row">
                                    <strong>E-poçt:</strong>
                                    <a 
                                        href={`mailto:${selectedContact.email}`} 
                                        style={{color: '#e67e22', fontWeight: 'bold', textDecoration: 'none'}}
                                        title="E-poçt göndər"
                                    >
                                        {selectedContact.email}
                                    </a>
                                </div>
                                <div className="detail-row">
                                    <strong>Telefon:</strong>
                                    <a 
                                        href={`tel:${selectedContact.phone}`} 
                                        title="Zəng et"
                                    >
                                        {selectedContact.phone}
                                    </a>
                                </div>
                                <div className="detail-row description">
                                    <strong>Mesaj:</strong>
                                    <p>{selectedContact.message}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <ConfirmModal 
                isOpen={showDeleteModal}
                title={t('admin.deleteConfirmTitle')}
                message={
                    <span>
                        <strong style={{ color: '#1a1a2e' }}>{contactToDelete?.name} {contactToDelete?.lastName}</strong> 
                        {" tərəfindən gələn mesajı silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz."}
                    </span>
                }
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteModal(false)}
            />
        </div>
    );
};

export default ContactsAdmin;
