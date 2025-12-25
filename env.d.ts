/// <reference types="vite/client" />

declare module '*.vue' {
    import { DefineComponent } from 'vue'
    const component: DefineComponent<{}, {}, any>
    export default component
}/// <reference types="vite/client" />

interface ResponseBody {
    code: number;
    message: string;
    data?: any;
}
