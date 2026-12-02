import { Navigate, Route, Routes } from "react-router-dom";
import { Loading } from "./components/Feedback";
import Layout, { type NavItem } from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Litiges from "./pages/admin/Litiges";
import Produits from "./pages/admin/Produits";
import Stats from "./pages/admin/Stats";
import Utilisateurs from "./pages/admin/Utilisateurs";
import Disponibles from "./pages/livreur/Disponibles";
import EnCours from "./pages/livreur/EnCours";
import Gains from "./pages/livreur/Gains";

const livreurLinks: NavItem[] = [
  { to: "/livreur", label: "Disponibles", end: true },
  { to: "/livreur/en-cours", label: "En cours" },
  { to: "/livreur/gains", label: "Mes gains" },
];

const adminLinks: NavItem[] = [
  { to: "/admin", label: "Statistiques", end: true },
  { to: "/admin/utilisateurs", label: "Utilisateurs" },
  { to: "/admin/produits", label: "Produits" },
  { to: "/admin/litiges", label: "Litiges" },
];

// Redirige chacun vers son espace. Les espaces client et vendeur (Jean Philippe)
// se branchent ici : ajouter "if (hasRole('CLIENT')) return <Navigate to='/client' />".
function Home() {
  const { user, loading, hasRole } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (hasRole("ADMIN")) return <Navigate to="/admin" replace />;
  if (hasRole("LIVREUR")) return <Navigate to="/livreur" replace />;
  return <p className="p-6 text-center text-slate-600">Votre espace n'est pas encore disponible dans cette version.</p>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Home />} />

      <Route
        path="/livreur"
        element={
          <ProtectedRoute role="LIVREUR">
            <Layout title="Espace livreur" links={livreurLinks} />
          </ProtectedRoute>
        }
      >
        <Route index element={<Disponibles />} />
        <Route path="en-cours" element={<EnCours />} />
        <Route path="gains" element={<Gains />} />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="ADMIN">
            <Layout title="Administration" links={adminLinks} />
          </ProtectedRoute>
        }
      >
        <Route index element={<Stats />} />
        <Route path="utilisateurs" element={<Utilisateurs />} />
        <Route path="produits" element={<Produits />} />
        <Route path="litiges" element={<Litiges />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
