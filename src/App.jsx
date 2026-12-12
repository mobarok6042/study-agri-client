import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "@/components/Layout.jsx";
import DashboardLayout from "@/components/DashboardLayout.jsx";
import Home from "@/pages/Home.jsx";
import SignIn from "@/pages/SignIn.jsx";
import SignUp from "@/pages/SignUp.jsx";
import ForgotPassword from "@/pages/ForgotPassword.jsx";
import ResetPassword from "@/pages/ResetPassword.jsx";
import FarmProfile from "@/pages/dashboard/FarmProfile.jsx";
import FarmDetails from "@/pages/dashboard/FarmDetails.jsx";
import AddCattle from "@/pages/dashboard/AddCattle.jsx";
import CattleList from "@/pages/dashboard/CattleList.jsx";
import CattleDetail from "@/pages/dashboard/CattleDetail.jsx";
import SellCattle from "@/pages/dashboard/SellCattle.jsx";
import SoldCattle from "@/pages/dashboard/SoldCattle.jsx";
import IngredientPrices from "@/pages/dashboard/IngredientPrices.jsx";
import ConcentratedMeal from "@/pages/dashboard/ConcentratedMeal.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Navigate to="profile" replace />} />
          <Route path="profile" element={<FarmProfile />} />
          <Route path="farm-details" element={<FarmDetails />} />
          <Route path="add-cattle" element={<AddCattle />} />
          <Route path="cattle-list" element={<CattleList />} />
          <Route path="cattle/:id" element={<CattleDetail />} />
          <Route path="sell-cattle" element={<SellCattle />} />
          <Route path="sold-cattle" element={<SoldCattle />} />
          <Route path="ingredients" element={<IngredientPrices />} />
          <Route path="concentrate" element={<ConcentratedMeal />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
