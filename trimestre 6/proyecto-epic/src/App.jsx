import { useState } from "react";
import Home from "./pages/Home";
import AdminDashboard from "./pages/AdminDashboard";
import ClienteDashboard from "./pages/ClienteDashboard";
import Entrenador from "./components/entrenador/Entrenador";
import Rutinas from "./pages/Rutinas";
import Progreso from "./pages/Progreso";
import Clases from "./pages/Clases";
import NavbarAdmin from "./components/admin/NavbarAdmin";
import Tienda from "./pages/Tienda";
import ShoppingCart from "./components/ShoppingCart"; // Ajusta la ruta si está en otra carpeta
import "./globals.css";

function App() {
  const [vista, setVista] = useState(() => {
    const usuarioGuardado = sessionStorage.getItem("usuario");
    const token = sessionStorage.getItem("token");
    const tokenTimestamp = sessionStorage.getItem("token_time");

    if (!usuarioGuardado || !token) return "home";

    const tiempoLimite = 2 * 60 * 60 * 1000;
    if (tokenTimestamp && Date.now() - Number(tokenTimestamp) > tiempoLimite) {
      sessionStorage.removeItem("usuario");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("token_time");
      return "home";
    }

    try {
      const usuario = JSON.parse(usuarioGuardado);

      if (usuario.rol === "admin") return "Administrador";
      if (usuario.rol === "cliente") return "Cliente";
      if (usuario.rol === "entrenador") return "Entrenador";

      return "home";
    } catch (error) {
      return "home";
    }
  });

  // Estado global del carrito y apertura del drawer
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleAddToCart = (product) => {
    if (!product) return;

    const cleanPrice =
      typeof product.price === "string"
        ? Number(product.price.replace(/[^0-9]/g, ""))
        : Number(product.price || 0);

    setCartItems((prev) => {
      const idx = prev.findIndex((item) => item.id === product.id);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + 1,
        };
        return updated;
      }
      return [
        ...prev,
        {
          ...product,
          price: cleanPrice,
          quantity: 1,
        },
      ];
    });

    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id, newQuantity) => {
    if (newQuantity < 1) return;
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleRemoveItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCheckout = () => {
    // Aquí conectas tu pasarela de pago o modal de checkout
    console.log("Items a pagar:", cartItems);
  };

  return (
    <>
      {vista === "home" && (
        <Home
          setVista={setVista}
          cartItems={cartItems}
          onAddToCart={handleAddToCart}
          onOpenCart={() => setIsCartOpen(true)}
        />
      )}
      {vista === "Cliente" && <ClienteDashboard setVista={setVista} />}
      {vista === "Entrenador" && <Entrenador setVista={setVista} />}
      {vista === "rutinas" && <Rutinas setVista={setVista} />}
      {vista === "progreso" && <Progreso setVista={setVista} />}
      {vista === "clases" && <Clases setVista={setVista} />}
      {vista === "Administrador" && <AdminDashboard setVista={setVista} />}
      {vista === "adminNav" && <NavbarAdmin setVista={setVista} />}
      {vista === "tienda" && (
        <Tienda
          cartItems={cartItems}
          onAddToCart={handleAddToCart}
          onOpenCart={() => setIsCartOpen(true)}
          setVista={setVista}
        />
      )}

      <ShoppingCart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleCheckout}
      />
    </>
  );
}

export default App;