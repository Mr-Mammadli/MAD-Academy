import React from 'react'
import Header from '../../components/client/Header'
import {Outlet} from "react-router-dom"
import Footer from '../../components/client/Footer'
import Chatbot from '../../components/client/Chatbot/Chatbot'

const Root = () => {
  return (
<>
<Header/>
<Outlet/>
<Chatbot/>
<Footer/>

</>  )
}

export default Root