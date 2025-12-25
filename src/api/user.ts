import { get, post, put, del } from '../utils/request.ts'
const userApi = {
    // 登录
    login: (data: { username: string; password: string }): Promise<ResponseBody> =>
        post<ResponseBody>(`auth/login`, data),

    // 获取用户菜单
    getMenu: (): Promise<ResponseBody> =>
        get<ResponseBody>(`menu/tree`)

}

export { userApi }