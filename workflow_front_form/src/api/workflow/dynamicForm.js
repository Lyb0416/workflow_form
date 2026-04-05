import request from '@/utils/request'

export function editForm(data) {
    return request({
        url: '/workflow/dynamicForm',
        method: 'put',
        data
    })
}

export function getDynamicForm(id) {
    return request({
        url: '/workflow/dynamicForm/' + id,
        method: 'get'
    })
}