import React, { useEffect } from 'react'
import { Outlet } from "react-router-dom"
import AdminHeader from '../../components/admin/AdminHeader'
import { useTranslation } from 'react-i18next'
import { getFromLocalStorage } from '../../utils/storage'

const AdminRoot = () => {
  const { i18n } = useTranslation();

  // Admin panel is always AZ
  useEffect(() => {
    i18n.changeLanguage('az');
    return () => {
      // When leaving admin, restore to browser language
      const saved = getFromLocalStorage('i18nextLng') || 'az';
      i18n.changeLanguage(saved);
    };
  }, [i18n]);

  return (
    <>
      <AdminHeader />
      <Outlet />
    </>
  )
}

export default AdminRoot