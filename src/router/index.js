import { createRouter, createWebHistory } from 'vue-router';
//import store from '@/store/index.js';

const routes = [
    {
        path: '/',
        name: 'chatPopup',
        component: async () => await import('../views/ChatPopupView.vue'),
        meta: {
            title: 'ChatPopup'
        }
    },
];

const router = createRouter({
    history: createWebHistory(process.env.BASE_URL),
    routes
});
/*
router.beforeEach((to, from, next) => {
    const menuList = store.state.menuList;
    const toPath = to.path;

    if (mIdx == -1 && toPath != '/') {
        alert("접근 권한이 없습니다. 관리자에게 문의하세요.");
        //next({ path: '/' });
        //next(error);
        next({ path: '/' });
    } else next(); //예정된 페이지로 이동
});
*/

export default router