import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuthStore } from "@/store/authStore";
import AppRouter from "@/routes/AppRouter";
{/*import { SmokeyBackground } from "./components/ui/SmokeyBackground";*/}
function App() {
    const initialize = useAuthStore((state) => state.initialize);

    useEffect(() => {
        initialize();
    }, [initialize]);

    return (
        <TooltipProvider>
            <BrowserRouter>
                {/*<SmokeyBackground color="#0a3253" backdropBlurAmount="sm" className="z-0" />*/}
                <AppRouter />
            </BrowserRouter>
        </TooltipProvider>
    );
}

export default App;