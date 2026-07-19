import { createContext, useContext, useState, useEffect } from "react";
import serverApi from "../components/utils/ApiHandler";

const AuthContext = createContext();

export const AuthHandler = ({ children }) => {

    const [user, setUser] = useState({ userData: {}, isAuthenticated: false, loading: true })

    const authOperator = async () => {
        const token = localStorage.getItem('accessToken')
        const uD = JSON.parse(localStorage.getItem('user'))
        if (token && uD) {
            try {
                const res = await serverApi.post("/auth/verify")
                setUser({ userData: uD, isAuthenticated: true, loading: false })

            } catch (err) {
                localStorage.removeItem('accessToken')
                localStorage.removeItem('user')
                setUser({ userData: {}, isAuthenticated: false, loading: false })
            }
        } else {
            try{
                setUser({ userData: {}, isAuthenticated: false, loading: false })
            }catch(err){
                console.log(err)
            }
        }
        console.log("loaded")
    }
    useEffect(() => {
        authOperator()

    }, [])

    const login = async (email, password) => {
        try {
            const res = await serverApi.post("/auth/login", {
                email,
                password,
            });

            console.log("Login Success:", res.data);

            if (res.data && res.data.accessToken) {

                localStorage.setItem("accessToken", res.data.accessToken);
                localStorage.setItem("user", JSON.stringify(res.data.user));
                setUser({ userData: res.data.user, isAuthenticated: true, loading: false })
                return true

            } else {
                throw new Error("Login or Server Error")
            }
        } catch (err) {
            console.error("Login or Server Error:", err);
            return false
        }
    }

    return (
        <AuthContext.Provider value={{ user, setUser, login }}>
            {children}
        </AuthContext.Provider>
    )

}
export const AuthData = () => useContext(AuthContext);