import React, { useState } from 'react';
import { FaBars } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom'; 

const Landing_Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <div className="w-full flex items-center justify-between bg-gray-950 py-4 px-6 md:px-16">
      <h1 className="text-3xl font-roboto font-bold text-cyan-400">StockPortFolio</h1>

      <ul className="hidden md:flex gap-10 font-medium text-gray-300 font-inter">
        <li className="px-4 py-2 hover:text-cyan-400"><Link to="/login">Login</Link></li>
      </ul>

      <div className="relative md:hidden">
        <FaBars className="text-xl text-gray-300 cursor-pointer" onClick={() => setMenuOpen(!menuOpen)} />
        {menuOpen && (
          <ul className="absolute right-0 mt-2 bg-gray-900 shadow-lg rounded py-2 w-40 z-10 font-inter text-sm text-gray-200">
            <li className="px-4 py-2 hover:bg-gray-800"><Link to="/login" onClick={handleLinkClick}>Login</Link></li>
          </ul>
        )}
      </div>
    </div>
  );
};

export default Landing_Navbar;
