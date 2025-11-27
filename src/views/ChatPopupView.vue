<template>
    <!-- 챗봇 컨테이너 -->
    <div class="chatbot-container"
        @dragenter="fileDragEnter"
        @dragover="fileDragOver"
        @dragleave="fileDragleave"
        @drop="fileDrop"
    >
        <div class="chatbot-header small" v-if="$route.query.view != 'iframe'">
            <!-- <div class="chatbot-logo">🤖</div> -->
             <div class="chatbot-logo">
                <div class="icon-songyi"></div>
            </div>
            <div class="chatbot-logo-name-wrap">
                <span>충북교육청 AI 배움이</span>
            </div>
        </div>

        
        <div class="chat-messages" ref="chatMessages">
            <template v-for="msg in messageHistory" :key="msg">
                <template v-if="msg.useYn == 'Y'">
                    <!-- loading msg -->
                    <div class="message bot-message loading-message" v-if="msg.type == 'loading'">
                        <!-- <div class="message-avatar">🤖</div> -->
                         <div class="message-avatar">
                            <div class="icon-songyi"></div>
                        </div>
                        <div class="message-content">
                            <div class="message-text">
                                <div class="loading-dots">
                                    <span class="loading-text">생각 중⏰</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- bot -->
                    <div class="message bot-message" v-else-if="msg.type == 'bot' || msg.type == 'answer'">
                        <div class="message-avatar">
                            <div class="icon-songyi"></div>
                        </div>
                        <div class="message-content">
                            <div class="message-text">
                                <template v-if="msg.type == 'bot'">
                                    <div class="message-inner-wrap">
                                        <p class="message-system"> {{ msg.content }} </p>
                                    </div>
                                </template>
                                <template v-else-if="msg.type == 'answer'">
                                    <div class="message-inner-wrap" v-for="(content, i) in msg.content" :key="content">
                                        <p v-if="msg.content.length > 1">{{ `[답변 ${i+1}.]` }}</p>
                                        <p class="atch-file-summary" v-if="content.answer != null" v-html="content.answer"></p>
                                       <template v-for="(source, i) in content.source" :key="source">
                                            <div class="file-source-wrap">
                                                <a class="file-source-link" target="_blank" :href="baseUrl + source.fileUrl">
                                                    {{ `${i+1}. ${source.fileNm}` }}
                                                </a>
                                                <button class="file-source-summary-btn" @click="requestSummaryOfSourceFile(source.fileUrl, source.fileNm)">
                                                    내용요약
                                                </button>
                                            </div>
                                            <div class="file-source-wrap">
                                                <a class="post-source-link" target="_blank" v-if="source.url != null" :href="source.url">
                                                    {{ `[바로가기] ${source.name}` }}
                                                </a>
                                            </div>
                                        </template>
                                        
                                    </div>
                                </template>
                            </div>
                            <div class="message-time">{{ msg.time }}</div>
                        </div>
                    </div>
                    <!-- user -->
                    <div class="message user-message" v-else-if="msg.type == 'user'">
                        <div class="message-content">
                            <div class="message-text">
                                <div class="message-inner-wrap">
                                    <p>{{ msg.content }}</p>
                                </div>
                            </div>
                            <div class="message-time">{{ msg.time }}</div>
                        </div>
                        <div class="message-avatar">👤</div>
                    </div>
                </template>
            </template>
        </div>
        
        <div class="chat-input-container">
            <!-- 업로드한 파일정보 표시 -->
            <div class="upload-file" v-if="uploadFile != null">
                <span class="upload-file-label">첨부파일:</span>
                <span class="upload-file-name">{{ uploadFile.name }}</span>
                <button class="upload-file-clear" @click="clearUploadFile()">
                    <span>x</span>
                </button>
            </div>
            
            <div class="chat-input">
                <div class="chat-input-inner-wrap">
                    <div class="atch-file-indicator" v-if="this.uploadFile">
                        <span>첨부파일</span>
                    </div>
                    <input type="text" name="chatInputArea" placeholder="질문을 입력하세요..." maxlength="500"
                        v-model="messageInput"
                        @keyup.enter="sendMessage()"
                    >
                </div>
                <button @click="sendMessage()">
                    <span>전송</span>
                </button>
            </div>
            <div class="quick-replies">
                <button class="quick-reply" @click="showWelcomeMessage()">
                    <span>도움말</span>
                </button>
                <button class="quick-reply" @click="clickFileUploadBtn()">
                    <span>파일첨부</span>
                </button>
            </div>
            <input type="file" class="atch-file" ref="atchFile" :accept="getFileAcceptList()"
                @change="handleFileChange($event)"
            >
        </div>
    </div>
</template>

<script>
import axios from 'axios';
import { marked } from 'marked';

export default {
    name: 'ChatPopupView',
    data() {
        return {
            baseUrl: process.env.BASE_URL,
            fileRoot: process.env.VUE_APP_FILE_ROOT,
            //로컬-test
            // webhookUrl: "https://stlsoft.app.n8n.cloud/webhook-test/3409138b-6746-47f2-aae1-568a6a0b45d2",
            //로컬
             webhookUrl: "https://stlsoft.app.n8n.cloud/webhook/3409138b-6746-47f2-aae1-568a6a0b45d2",
            //도커, 회사서버
            // webhookUrl: window.location.protocol + "//" + window.location.host + "/webhook/3409138b-6746-47f2-aae1-568a6a0b45d2",
            
            acceptFormatList: [
                {ext:'txt', type: ['text/plain']}
                , {ext:'pdf', type: ['application/pdf']}
                , {
                    ext:'xlsx'
                    , type: [
                        //MSOFFICE EXCEL XLSX
                        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                        //한컴오피스 XLSX
                        , 'application/haansoftxlsx'
                    ]
                }
            ],
            
            isDragged: false,   //Drag&Drop 상태
            viewType: null,     //iframe요청인지 확인..
            allowedFileSize: 1024*1024*25,  //25MB

            messageInput: '',
            uploadFile: null,
            messageHistory: [],

            sessionId: null,
        }
    },
    components: {
        
    },
    beforeMount() {
        console.log("popup beforemount", this.$route.query);
    },
    mounted() {
        console.log("popup mounted", this.$route.query);
        this.showWelcomeMessage();
    },
    computed : {
    },
    watch: {
        messageHistory : {  //채팅내용 갱신 시 실행
            immediate: true,
            handler() {
                if(this.messageHistory.length > 0) {
                    const chatMessages = this.$refs.chatMessages;   //채팅영역
                    //스크롤 위치조정
                    this.$nextTick(() => {
                        chatMessages.scrollTop = chatMessages.scrollHeight;
                    });
                }
            }
        }
    },
    methods : {
        //1. 통신 ==============================================================
        //1-1) 메시지 전송
        //SessionId 발급요청
        async requestSessionId() {
            const sendData = {init: 'Y'};
                await axios.post(
                    this.webhookUrl, sendData//, {...headers}
                ).then(response => {
                    console.log("sessionId req: ", response);
                    this.sessionId = response.data[0].uuid;
                }).catch(error => {
                    console.log(error);
                    const sendTimestamp = new Date().toLocaleTimeString();
                    const message = 'SessionId를 발급받지 못하였습니다. 화면을 새로고침하시기 바랍니다.';
                    const newMsg = {type: 'bot', content: message, time: sendTimestamp, useYn: 'Y'};
                    this.addMessageHistory(newMsg);
                })
        },

        //1. 통신 ==============================================================
        //1-1) 메시지 전송
        async sendMessage() {
            const uploadFile = this.uploadFile;
            
            let message = this.messageInput;
            if(message == null || message.trim() == '') return;
            else message = message.trim();
            
            const sendTimestamp = new Date().toLocaleTimeString();
            const newUserMsg = {type: 'user', content: null, time: sendTimestamp, useYn: 'Y'};
            // 사용자 메시지 표시
            if(uploadFile == null) newUserMsg.content = message;
            else newUserMsg.content = `[${uploadFile.name}]\n${message}`;
            this.addMessageHistory(newUserMsg);

            this.messageInput = '';
            this.uploadFile = null;

            // 로딩 메시지 표시
            const newLoadingMsg = {type: 'loading', content: null, time: null, useYn: 'Y'};
            this.addMessageHistory(newLoadingMsg);

            // 웹훅으로 데이터 전송 - file전송을 위한 form data
            const sendData = new FormData();
            sendData.append("sessionId", this.sessionId);
            sendData.append("uploadFile", uploadFile);
            sendData.append("ques", message);
            const headers = {'Content-Type': 'multipart/form-data'};
            try {
                const response = await axios.post(
                    this.webhookUrl, sendData, {...headers}
                );
                // 응답
                console.log('웹훅 응답:', response.data);

                // 로딩 메시지 제거
                this.discardLoadingMessage();
                // 메시지 데이터 생성
                const newMsg = this.createResponseMessageData(response.data);
                this.addMessageHistory(newMsg);
            } catch (error) {
                console.error('웹훅 요청 실패:', error);
                console.error('에러 상세:', {
                    message: error.message,
                    code: error.code,
                    response: error.response?.data,
                    status: error.response?.status
                });
                // 로딩 메시지 제거
                this.discardLoadingMessage();
                // 에러 메시지 표시
                const errorTimestamp = new Date().toLocaleTimeString();
                const errorMsg = {type: 'bot', content: null, time: errorTimestamp, useYn: 'Y'};
                if(error.code === 'ECONNABORTED') {
                    errorMsg.content = '⏰ 요청 시간이 초과되었습니다. 웹훅 서버가 응답하지 않습니다.\n\n다음을 확인해주세요:\n• 웹훅 서버가 실행 중인지 확인\n• 네트워크 연결 상태 확인\n• 잠시 후 다시 시도';
                } else if(error.response) {
                    errorMsg.content = `🚫 서버 오류가 발생했습니다.\n상태 코드: ${error.response.status}\n오류 내용: ${error.response.data || '알 수 없는 오류'}`;
                } else if(error.request) {
                    errorMsg.content = '🔌 서버에 연결할 수 없습니다.\n\n확인사항:\n• 웹훅 URL이 올바른지 확인\n• 서버가 실행 중인지 확인\n• 방화벽 설정 확인';
                } else {
                    errorMsg.content = `❌ 알 수 없는 오류가 발생했습니다.\n오류 메시지: ${error.message}`;
                }
                this.addMessageHistory(errorMsg);
            }
        },
        //1-2) 소스파일 요약요청
        async requestSummaryOfSourceFile(path, fileName) {
            let data = null;
            let isSuccess = false;
            await axios.get(path, {responseType: 'blob'})
                .then(response => {
                    console.log("response", response);
                    isSuccess = true;
                    data = response.data;
                }).catch(error => {
                    console.log("getSource error", error);
                    const errorTimestamp = new Date().toLocaleTimeString();
                    const errorMsg = {type: 'bot', content: null, time: errorTimestamp, useYn: 'Y'};
                    errorMsg.content = `파일을 가져오는 도중에 오류가 발생하였습니다.\n(${error.message})`;
                    this.addMessageHistory(errorMsg);
                });
            if(isSuccess) {
                const file = new File([data], fileName, {type: data.type});
                //파일타입, 크기 확인 후 전송
                const isProcess = this.checkFileInfo(file);
                if(isProcess) {
                    this.uploadFile = file;
                }
            }
        },
        // end of 1. 통신 ======================================================


        //2. 이벤트 ============================================================
        //2-1) Drag & Drop -------------------------------------
        fileDragEnter() {
            this.isDragged = true;
        },
        fileDragleave() {
            this.isDragged = false;
        },
        fileDragOver(e) {
            e.preventDefault(); // 드롭을 허용하도록 prevetDefault() 호출
        },
        fileDrop(e) {
            e.preventDefault(); // 기본 액션을 막음 (링크 열기같은 것들)
            this.isDragged = false;
            const files = e.dataTransfer.files;
            const targetFile = files[0];
            console.log("targetFile", targetFile)
            //허용확장자 외의 경우, 메세지 추가삽입
            const isProcess = this.checkFileInfo(targetFile);
            if(isProcess) this.uploadFile = files[0];   //허용파일 --> 파일 변수에 저장
            else this.uploadFile = null;                //허용하지 않는 파일 --> 파일 변수 Clear
        },
        // end of 2-1) --------------------------------------------
        //2-2) 파일 등록/변경 이벤트
        handleFileChange(e) {
            const files = e.target.files;
            const targetFile = files[0];
            //허용확장자 외의 경우, 메세지 추가삽입
            const isProcess = this.checkFileInfo(targetFile);
            if(isProcess) this.uploadFile = files[0];   //허용파일 --> 파일 변수에 저장
            else this.uploadFile = null;                //허용하지 않는 파일 --> 파일 변수 Clear
            e.target.value = '';                        //input file element 내용 초기화
        },
        //2-3) 파일업로드 버튼
        clickFileUploadBtn() {
            this.$refs.atchFile.click();
        },
        //2-4) 파일제거 버튼
        clearUploadFile() {
            this.uploadFile = null;
        },
        // end of 2. 이벤트 ====================================================


        //3. 메시지 ==========================================================
        // 3-1) 메시지 정보 추가
        addMessageHistory(message) {
            this.messageHistory.push(message);
            console.log("message", message);
            this.messageHistory = JSON.parse(JSON.stringify(this.messageHistory));
        },
        // 3-2) 로딩메시지 숨기기
        discardLoadingMessage() {
            this.messageHistory.forEach(msg => {
                if(msg.type == 'loading') msg.useYn = 'N';
            });
        },
        // 3-3) 환영 메시지 추가
        showWelcomeMessage() {
            //n8n으로 sessionId 요청
            this.requestSessionId();
            const sendTimestamp = new Date().toLocaleTimeString();
            const message = '안녕하세요! 충북교육청 AI 배움이에요 😊 궁금한 것이 있으시면 언제든 질문해주세요.\n배움이Tip:\n1. 정확한 년도를 입력하시면 더욱 정확한 정보를 알려드릴 수 있어요.\n2. 첨부파일을 **요약하거나(또는 요약문에 대한 추가 요청을 할 때)**만 "요약" 또는 "정리"라는 단어를 반드시 사용해주세요.';
            const newMsg = {type: 'bot', content: message, time: sendTimestamp, useYn: 'Y'};
            this.addMessageHistory(newMsg);
        },
        // 3-4) 응답메시지 데이터 생성
        createResponseMessageData(data) {
            const responseTimestamp = new Date().toLocaleTimeString();
            const newMsg = {type: 'bot', content: null, time: responseTimestamp, useYn: 'Y'};
            if(data) {
                // 배열인 경우(응답이 있는 경우)
                if(Array.isArray(data)) {
                    const content = [];
                    data.forEach(item => {
                        console.log("item", item);
                        const contentItem = {answer: null, source: []};
                        if(item.answer) {
                            const answerArr = item.answer.split("\n[");
                            console.log(answerArr);
                            const answer = answerArr[0];
                            const sourceArrStr = answerArr[1];
                            console.log("test", sourceArrStr);
                            contentItem.answer = marked(answer);
                            if(sourceArrStr != undefined && sourceArrStr.length > 0) {
                                const sourceArr = JSON.parse("["+sourceArrStr);
                                const source = [];
                                sourceArr.forEach(s => {
                                    const lastIdx = s.file_name.lastIndexOf(".");
                                    const namePart = s.file_name.substring(0, lastIdx);
                                    const newName = `${namePart}.pdf`;
                                    source.push({fileNm: newName, fileUrl: this.fileRoot + s.source, url:s.url, name:s.list_name});
                                    
                                });
                                contentItem.source = source;
                            }
                        }
                        content.push(contentItem);
                    })
                    newMsg.type = 'answer';
                    newMsg.content = content;
                } 
                // 문자열인 경우
                else if(typeof data === 'string') newMsg.content = data; 
                // 객체인 경우
                else if(typeof data === 'object') {
                    let messageText = '';
                    if (data.text) messageText = data.text;
                    else if (data.message) messageText = data.message;
                    else if (data.content) messageText = data.content;
                    else if (data.answer) messageText = data.answer;
                    else if (data.source) messageText = data.source;
                    else { // 객체의 모든 값을 문자열로 변환
                        messageText = JSON.stringify(data, null, 2);
                    }
                    newMsg.content = messageText;
                } 
                // 기타 타입
                else newMsg.content = String(data);
            } else newMsg.content = '서버에서 빈 응답을 받았습니다.';
            return newMsg;
        },
        // end of 3. 메시지 ==================================================


        //유틸리티 =============================================================
        // 허용되는 파일형식 (String)
        getFileAcceptList() {
            const newList = [];
            this.acceptFormatList.forEach(item => {
                newList.push("." + item.ext);
            });
            return newList.join(',');
        },
        // 파일정보 확인 (boolean)
        checkFileInfo(file) {
            const fileType = file.type;
            const fileSize = file.size;
            let isAllowedFormat = false;
            let isAllowedSize = false;
            let isProcess = false;
            //포맷 확인
            this.acceptFormatList.forEach(item => {
                if(item.type.includes(fileType)) isAllowedFormat = true;
            });
            //크기 확인(25MB)
            if(this.allowedFileSize >= fileSize) isAllowedSize = true;

            if(isAllowedFormat && isAllowedSize) isProcess = true;
            else {
                let message = '';
                const formatStr = this.getFileAcceptList().replaceAll(".", "").replaceAll(",", ", ");
                if(!isAllowedFormat && isAllowedSize) {
                    message = `[${file.name}]은 허용되지 않는 형식의 파일입니다.\n${formatStr}형식의 파일을 업로드 바랍니다.`;
                } else if(isAllowedFormat && !isAllowedSize) {
                    message = `[${file.name}]의 파일크기가 25MB를 초과하였습니다.\n25MB이하의 파일로 업로드 바랍니다.`;
                } else {
                    message = `[${file.name}]의 파일형식과 크기가 적합하지 않습니다.\n아래 내용을 확인 후 업로드 바랍니다.`
                    message += `\n - 허용되는 파일형식: ${formatStr}`;
                    message += `\n - 최대 파일크기: 25MB`;
                }

                const sendTimestamp = new Date().toLocaleTimeString();
                const newMsg = {type: 'bot', content: message, time: sendTimestamp, useYn: 'Y'};
                console.log("checkFile", newMsg);
                this.addMessageHistory(newMsg);
            }
            return isProcess;
        },
        // end of 유틸리티 =====================================================
    }
}
</script>