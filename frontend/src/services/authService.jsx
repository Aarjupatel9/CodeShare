import { getBackendUrl, preloadConfig } from '../hooks/useConfig'
import { parseApiResponse, formatFetchError } from '../utils/parseApiResponse'

const getBackendURL = async () => {
    await preloadConfig();
    return getBackendUrl();
};

class AuthService {

    login(requestPayload) {
        return new Promise(function (resolve, reject) {
            const fetchPostOptions = {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json;charset=UTF-8",
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Method": "GET,POST,PUT,DELETE,OPTIONS",
                    "Access-Control-Allow-Headers": "Content-Type,Authorization",
                },
                body: JSON.stringify(requestPayload)
            };
            getBackendURL()
                .then((baseUrl) => fetch(baseUrl + "/api/auth/login", fetchPostOptions))
                .then((response) => parseApiResponse(response))
                .then((res) => {
                    if (res.success) {
                        localStorage.setItem("currentUser", JSON.stringify(res.user))
                        resolve(res);
                    } else {
                        reject(res.message || res.error || "Login failed. Please try again.");
                    }
                })
                .catch((e) => {
                    console.error("error : ", e);
                    reject(formatFetchError(e, "Login failed. Please try again."));
                });
        });
    }

    checkUserLogInStatus() {
        return new Promise(function (resolve, reject) {
            const currentUser = localStorage.getItem("currentUser") ? JSON.parse(localStorage.getItem("currentUser")) : null;

            if (currentUser) {
                var requestPayload = {
                    email: currentUser.email
                }
            } else {
                reject({ type: 0, message: "User not found locally" });
                return;
            }
            const fetchPostOptions = {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json;charset=UTF-8",
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Method": "GET,POST,PUT,DELETE,OPTIONS",
                    "Access-Control-Allow-Headers": "Content-Type,Authorization",
                },
                body: JSON.stringify(requestPayload)
            };
            getBackendURL()
                .then((baseUrl) => fetch(baseUrl + "/api/auth/checkUserLogInStatus", fetchPostOptions))
                .then((response) => parseApiResponse(response))
                .then((res) => {
                    if (res.success) {
                        localStorage.setItem("currentUser", JSON.stringify(res.user))
                        resolve(res);
                    } else {
                        reject({ type: 1, message: res.message || res.error || "Session check failed." });
                    }
                })
                .catch((e) => {
                    console.error("error : ", e);
                    reject({ type: 2, message: formatFetchError(e, "Unable to verify session.") });
                });
        });
    }

    register(requestPayload) {
        return new Promise(function (resolve, reject) {
            const fetchPostOptions = {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json;charset=UTF-8",
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Method": "GET,POST,PUT,DELETE,OPTIONS",
                    "Access-Control-Allow-Headers": "Content-Type,Authorization",
                },
                body: JSON.stringify(requestPayload)
            };
            getBackendURL()
                .then((baseUrl) => fetch(baseUrl + "/api/auth/register", fetchPostOptions))
                .then((response) => parseApiResponse(response))
                .then((res) => {
                    if (res.success) {
                        resolve(res);
                    } else {
                        reject(res.message || res.error || "Registration failed. Please try again.");
                    }
                })
                .catch((e) => {
                    console.error("error : ", e);
                    reject(formatFetchError(e, "Registration failed. Please try again."));
                });
        });
    }

   

    logout() {
        return new Promise(function (resolve, reject) {
            try {
                const fetchPostOptions = {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json;charset=UTF-8",
                        "Access-Control-Allow-Origin": "*",
                        "Access-Control-Allow-Method": "GET,POST,PUT,DELETE,OPTIONS",
                        "Access-Control-Allow-Headers": "Content-Type,Authorization",
                    }
                };
                getBackendURL()
                    .then((baseUrl) => fetch(baseUrl + "/api/auth/logout", fetchPostOptions))
                    .then((response) => parseApiResponse(response))
                    .then((res) => {
                        localStorage.removeItem("currentUser");
                        resolve(res);
                    })
                    .catch((e) => {
                        // Even if API fails, clear local storage
                        localStorage.removeItem("currentUser");
                        console.error("Logout error: ", e);
                        resolve({ success: true, message: "Logged out locally" });
                    });
            } catch (error) {
                // Fallback: clear local storage even if fetch fails
                localStorage.removeItem("currentUser");
                resolve({ success: true, message: "Logged out locally" });
            }
        });
    }

}

const AuthServiceService = new AuthService();

export default AuthServiceService;