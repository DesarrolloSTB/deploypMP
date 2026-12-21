import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { resolveHostPlatform } from "./lib/host-platform";
import { EstimatePage } from "./pages/EstimatePage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PlatformDetailPage } from "./pages/PlatformDetailPage";

function App() {
  const hostSlug = resolveHostPlatform();

  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={hostSlug ? <PlatformDetailPage slug={hostSlug} isHostLanding /> : <HomePage />}
        />
        <Route path="/estimate" element={<EstimatePage />} />
        <Route path="/platforms/:id" element={<PlatformDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export default App;
