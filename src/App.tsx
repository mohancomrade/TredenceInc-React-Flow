import { BrowserRouter, Routes, Route } from "react-router-dom";
import BaseLayout from "./layout";
import HomePage from "./pages";

function App() {
  return (
    <BrowserRouter>
      <Routes >
        <Route path="/" element={<BaseLayout />}>
          <Route index element={<HomePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App