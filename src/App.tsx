import React from "react";
import { Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Home } from "./pages/Home";
import { CreateRanking } from "./pages/CreateRanking";
import { VoteRanking } from "./pages/VoteRanking";
import { ResultsRanking } from "./pages/ResultsRanking";

const App: React.FC = () => {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/criar" element={<CreateRanking />} />
        <Route path="/ranking/:id" element={<VoteRanking />} />
        <Route path="/ranking/:id/resultados" element={<ResultsRanking />} />
        <Route
          path="*"
          element={
            <div className="min-h-screen pt-14 flex items-center justify-center">
              <div className="text-center">
                <p className="font-display text-8xl text-[#E8FF00] mb-4">404</p>
                <p className="font-body text-[#555555]">Página não encontrada.</p>
              </div>
            </div>
          }
        />
      </Routes>
    </>
  );
};

export default App;
