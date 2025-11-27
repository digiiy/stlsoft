import { createStore } from 'vuex';
//import createVuexPersistedState from 'vuex-persistedstate';
//import * as util from '@/assets/commonUtil.js';
//import axios from 'axios';
//import router from '@/router/index.js';
//import getFingerprint from '@/assets/fingerprint.js';
//import * as helper from './requestHelper.js';


//Browser 정보 생성
//const fingerprint = getFingerprint();

export default createStore({
    plugins: [
        /*
        createVuexPersistedState(
            {
                key: 'CHAT_VUE'              //Storage에 저장할 데이터의 Key 설정
                , storage: window.sessionStorage    //Storage 지정
                , paths: [
                    'accessToken'
                    , 'userNm'
                    , 'menuList'
                    , 'menuStructure'
                ]
            }
        )
        */
    ],
    modules: {
    },
    state: {
        /*
        accessToken: null,
        userNm: null,
        menuList: [],
        menuStructure: [],
        isAdmLoading: false,
        */
    },
    getters: {

    },
    mutations: {
        
    },
    actions: {

    }
})