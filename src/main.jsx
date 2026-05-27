import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Login from "./pages/Login.jsx";
import Layout from "./layout/Layout.jsx";
import NotFound from "./pages/NotFound.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import UsersPage from "./pages/UsersPage.jsx";
import SurveyPage from "./pages/SurveyPage.jsx";
import CreateSurvey from "./pages/CreateSurvey.jsx";
import AllResponses from "./pages/AllResponses.jsx";
import Roles from "./pages/Roles.jsx";
import { Provider } from "react-redux";
import { store } from "./redux/store.js";
import ProtectedRoutes from "./routes/ProtectedRoutes.jsx";
import Forbidden from "./pages/Forbidden.jsx";
import Charging from "./pages/Charging.jsx";
import { Toaster, toast } from "sonner";
import PrivateRoutes from "./routes/PrivateRoutes.jsx";
import SectionHeader from "./pages/SectionHeader.jsx";
// import Questionnaire from "./pages/Questionnaire.jsx";
import Reports from "./pages/Reports.jsx";
import Answers from "./pages/Answers.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Toaster position="top-right" richColors />
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/login" element={<PrivateRoutes />} />
          <Route path="/forbidden" element={<Forbidden />} />
          <Route element={<ProtectedRoutes />}>
            <Route element={<Layout />}>
              <Route element={<ProtectedRoutes permission="Dashboard" />}>
                <Route path="/dashboard" element={<Dashboard />} />
              </Route>

              <Route
                element={<ProtectedRoutes permission="Masterlist Management" />}
              >
                <Route path="/section-header" element={<SectionHeader />} />
              </Route>
              <Route
                element={<ProtectedRoutes permission="Masterlist Management" />}
              >
                <Route path="/answers" element={<Answers />} />
              </Route>

              <Route
                element={<ProtectedRoutes permission="Survey Management" />}
              >
                <Route path="/surveypage" element={<SurveyPage />} />
              </Route>

              <Route
                element={<ProtectedRoutes permission="Survey Management" />}
              >
                <Route path="/create-survey" element={<CreateSurvey />} />
              </Route>

              <Route
                element={<ProtectedRoutes permission="Report Management" />}
              >
                <Route path="/all-responses" element={<AllResponses />} />
              </Route>
              <Route
                element={<ProtectedRoutes permission="Report Management" />}
              >
                <Route path="/reports" element={<Reports />} />
              </Route>

              <Route element={<ProtectedRoutes permission="User Management" />}>
                <Route path="/charging" element={<Charging />} />
              </Route>

              <Route element={<ProtectedRoutes permission="User Management" />}>
                <Route path="/roles" element={<Roles />} />
              </Route>

              <Route element={<ProtectedRoutes permission="User Management" />}>
                <Route path="/users" element={<UsersPage />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
