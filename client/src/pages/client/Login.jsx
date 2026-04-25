import React, { useEffect, useState } from 'react';
import SignIn from '../../components/client/Home/SignIn';

const Login = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch('http://localhost:8080/users')
      .then(res => res.json())
      .then(allusers => setUsers(allusers));
  }, []);

  return (
    <>
      <SignIn users={users} setUsers={setUsers} />
    </>
  );
};

export default Login;
