import { get, post, put, del } from '../utils/request.ts'
import type {UnwrapRef} from "vue";
const workflowApi = {
    // 获取个人模型列表
    getModelList: (): Promise<ResponseBody> =>
        get<ResponseBody>(`model/my`),
    createModel: (value: UnwrapRef<{ name: string; description: string; modelKey: string }>): Promise<ResponseBody> =>
        post<ResponseBody>(`model/create`, value),
}

export { workflowApi }
