import React from 'react';
import { Outlet } from 'react-router-dom';
import { Container } from '@mui/material';
import Navbar from './Navbar';

const Layout = () => {
  return (
    <>
      <Navbar />
      <Container maxWidth="lg" className="main-content">
        <Outlet />
      </Container>
    </>
  );
};

export default Layout;