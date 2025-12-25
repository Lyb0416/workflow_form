import axios, {type AxiosResponse} from 'axios'
import router from '../router'

const BASE_URL = import.meta.env.VITE_APP_BASE_URL

// 创建 axios 实例
const service = axios.create({
    baseURL: BASE_URL,
    timeout: 5000,
    withCredentials: true,
})

// 请求拦截器
service.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`
        }
        return config
    },
    (error) => Promise.reject(error)
)

// 响应拦截器 - 关键：添加泛型类型
service.interceptors.response.use(
    (response: AxiosResponse) => {
        // 统一返回 data，使业务层不需要 .data
        return response.data
    },
    (error) => {
        const status = error.response?.status

        if (status) {
            switch (status) {
                case 401:
                    router.replace({ path: '/' })
                    break
                case 403:
                    setTimeout(() => router.replace({ path: '/' }), 1000)
                    break
                case 404:
                    console.warn('请求资源不存在')
                    break
            }
        }
        return Promise.reject(error)
    }
)

// =========================
//     请求方法封装 - 添加泛型支持
// =========================
export function get<T = any>(url: string, params?: object): Promise<T> {
    return service.get(url, { params })
}

export function post<T = any>(url: string, data = {}): Promise<T> {
    return service.post(url, data)
}

export function put<T = any>(url: string, data = {}): Promise<T> {
    return service.put(url, data)
}

export function del<T = any>(url: string, data = {}): Promise<T> {
    return service.delete(url, { data })
}

export function getBaseURL() {
    return BASE_URL
}

export default service