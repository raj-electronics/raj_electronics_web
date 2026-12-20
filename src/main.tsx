import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminCategoriesPage, AdminDashboardPage, AdminLoginPage, AdminProductFormPage, AdminProductsPage, AdminSettingsPage, ContactPage, InviteAcceptPage, NotFoundPage, ProductsPage, Shell } from './components/Site';
import { HomeRedesign } from './components/HomeRedesign';
import './styles.css';
import './visual-refresh.css';

function App(){return <BrowserRouter><Routes><Route path="/" element={<Shell><HomeRedesign/></Shell>}/><Route path="/products" element={<Shell><ProductsPage/></Shell>}/><Route path="/contact" element={<Shell><ContactPage/></Shell>}/><Route path="/auth/accept-invite" element={<InviteAcceptPage/>}/><Route path="/admin/login" element={<AdminLoginPage/>}/><Route path="/admin" element={<AdminDashboardPage/>}/><Route path="/admin/products" element={<AdminProductsPage/>}/><Route path="/admin/products/new" element={<AdminProductFormPage/>}/><Route path="/admin/products/:id" element={<AdminProductFormPage/>}/><Route path="/admin/categories" element={<AdminCategoriesPage/>}/><Route path="/admin/settings" element={<AdminSettingsPage/>}/><Route path="/404" element={<NotFoundPage/>}/><Route path="*" element={<Navigate to="/404" replace/>}/></Routes></BrowserRouter>}

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
