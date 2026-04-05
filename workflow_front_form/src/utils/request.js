// 接收父页面发送的 token
window.addEventListener('message', (event) => {
    console.log('收到消息:', event.origin, event.data)  // 加调试
    if (event.origin !== 'http://localhost:6633') return

    const { type, token } = event.data
    if (type === 'setToken' && token) {
        localStorage.setItem('token', token)
        console.log('token 已保存:', token)
    }
})

// 请求拦截器里使用
import axios from 'axios'

const service = axios.create({
    baseURL: 'http://localhost:8090',
    timeout: 5000
})

service.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers['Authorization'] = 'Bearer ' + token
        }
        return config
    },
    error => Promise.reject(error)
)

export default service