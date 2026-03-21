import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { RoleProvider } from "./context/RoleContext";
import { CartProvider } from "./context/CartContext";
import RoleRoute from "./components/RoleRoute";
import DashboardLayout from "./components/DashboardLayout";
import Login from "./components/Login";
import Register from "./components/Register";
import "./styles/App.css";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./components/Dashboard";
import Product from "./components/Product";
import ProductsList from "./components/ProductsList";
import RentalRequest from "./components/RentalRequest";
import MyProfile from "./components/MyProfile";

import RenterDashboard from "./components/RenterDashboard";
import RenterProducts from "./components/RenterProducts";
import RenterCart from "./components/RenterCart";
import RenterProfile from "./components/RenterProfile";
import RenterProductDetails from "./components/RenterProductDetails";

export default function App() {
  return (
    <RoleProvider>
      <CartProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<DashboardLayout />}>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-profile"
              element={
                <ProtectedRoute>
                  <RenterProfile />
                </ProtectedRoute>
              }
            />

            <Route
              path="/product"
              element={
                <RoleRoute allow={["LENDER"]}>
                  <Product />
                </RoleRoute>
              }
            />
            <Route
              path="/product/:id"
              element={
                <RoleRoute allow={["LENDER"]}>
                  <Product />
                </RoleRoute>
              }
            />
            <Route
              path="/products"
              element={
                <RoleRoute allow={["LENDER"]}>
                  <ProductsList />
                </RoleRoute>
              }
            />
            <Route
              path="/rental-requests"
              element={
                <RoleRoute allow={["LENDER"]}>
                  <RentalRequest />
                </RoleRoute>
              }
            />
            <Route
              path="/lender/profile"
              element={
                <RoleRoute allow={["LENDER"]}>
                  <MyProfile />
                </RoleRoute>
              }
            />

            <Route
              path="/renter/dashboard"
              element={
                <RoleRoute allow={["BUYER"]}>
                  <RenterDashboard />
                </RoleRoute>
              }
            />
            <Route
              path="/renter/products"
              element={
                <RoleRoute allow={["BUYER"]}>
                  <RenterProducts />
                </RoleRoute>
              }
            />
            <Route
              path="/renter/cart"
              element={
                <RoleRoute allow={["BUYER"]}>
                  <RenterCart />
                </RoleRoute>
              }
            />

            <Route
              path="/renter/products/:id"
              element={
                <RoleRoute allow={["BUYER"]}>
                  <RenterProductDetails />
                </RoleRoute>
              }
            />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </CartProvider>
    </RoleProvider>
  );
}
