import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import store from './store';
import axios from 'axios';
//import { quillEditor } from 'vue3-quill';

axios.defaults.baseURL = process.env.BASE_URL;   //기본값, import 패키지 설정
//createApp(App).use(store).use(router).use(quillEditor).mount('#app');
createApp(App).use(store).use(router).mount('#app');