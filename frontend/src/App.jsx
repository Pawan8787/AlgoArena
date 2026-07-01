import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RootLayout from './layouts/RootLayout.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ChallengeCreate from './pages/ChallengeCreate.jsx';
import ChallengeJoin from './pages/ChallengeJoin.jsx';
import Challenge from './pages/Challenge.jsx';
import ChallengeResults from './pages/ChallengeResults.jsx';
import JoinByCode from './pages/JoinByCode.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RootLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/challenge/create" element={<ChallengeCreate />} />
          <Route path="/challenge/join" element={<ChallengeJoin />} />
          <Route path="/challenge/join/:code" element={<JoinByCode />} />
          <Route path="/challenge/:id" element={<Challenge />} />
          <Route path="/challenge/:id/results" element={<ChallengeResults />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
