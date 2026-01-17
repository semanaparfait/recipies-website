import { Routes, Route } from 'react-router-dom'
import Home from "@/pages/Home"
import Register from "@/pages/Register"
import Login from "@/pages/Login"
import { Toaster } from 'react-hot-toast'

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* <Route path="/account" element={<Account />} /> */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Routes>
      <Toaster position="bottom-right" />
    </>
  )
}

export default App
