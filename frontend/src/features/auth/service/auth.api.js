import axios from 'axios'

const api = axios.create({
    baseURL: "http://localhost:3000",
    wihtCredential: true
})

export async function register({username, email, password}){

    try {
        let response = await api.post('/api/auth/register',
            {username , email ,password}
        )

        return response.data

    } catch (error) {
        console.log("err through api of register", error)
    }

}

export async function login({ email, password}){

    try {
        let response = await api.post('/api/auth/login',
            { email ,password}
        )

        return response.data

    } catch (error) {
        console.log("err through api of login", error)
    }

}

export async function logout(){

    try {
        let response = await api.get('/api/auth/logout')

        return response.data

    } catch (error) {
        console.log("err through api of logout", error)
    }

}

export async function getMe(){

    try {
        let response = await api.get('/api/auth/get-me')

        return response.data

    } catch (error) {
        console.log("err through api of getme", error)
    }

}