import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/login/Login";
import PainelAudit from "../pages/painelAudit/PainelAudit";

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />

                <Route path="/painelAudit" element={<PainelAudit/>}/>
            </Routes>
        </BrowserRouter>
    );
}