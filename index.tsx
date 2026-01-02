
import { GoogleGenAI } from "@google/genai";

// Native Vanilla JS App Logic
// This app uses native DOM manipulation to provide a fast, framework-less experience.

interface MockScreen {
    prompt: string;
    uiType: 'music' | 'finance' | 'list' | 'image' | 'text';
    items?: any[];
    image?: string;
    description?: string;
    isLoggedIn?: boolean;
}

interface ChatApp {
    id: string;
    name: string;
    description: string;
    longDescription: string;
    category: string;
    icon: string;
    color: string;
    mockScreens: MockScreen[];
    noLogin?: boolean;
    groundingUrl?: string;
    subtleBg?: string; // Branded background for chat responses
}

const SAMPLE_APPS: ChatApp[] = [
    { 
        id: 'infosys', 
        name: 'Infosys', 
        description: 'Next-generation digital services and consulting', 
        longDescription: 'Infosys is a global leader in next-generation digital services and consulting. We enable clients in more than 50 countries to navigate their digital transformation. Our AI-first core helps prioritize the execution of change with agile digital at scale.',
        category: 'Featured', 
        icon: 'Inf', 
        color: 'bg-blue-700',
        subtleBg: 'bg-[#f0f7ff]', // Subtle Infosys Blue
        noLogin: true,
        groundingUrl: 'https://www.infosys.com',
        mockScreens: [
            { 
                prompt: "@Infosys what are your main service offerings?", 
                uiType: 'text',
                description: 'Explore our core services including Digital Marketing, Cloud-Native development, AI and Data Analytics, and Cybersecurity.',
                isLoggedIn: false
            },
            { 
                prompt: "@Infosys tell me about sustainability initiatives", 
                uiType: 'text',
                description: 'Infosys has been carbon neutral for four consecutive years. We focus on ESG goals that empower 10 million people through reskilling.',
                isLoggedIn: false
            },
            { 
                prompt: "@Infosys check my project status", 
                uiType: 'list',
                items: [
                    { title: 'Project Phoenix', artist: 'Development Phase', value: '75% Complete' },
                    { title: 'Security Audit', artist: 'Review Pending', value: 'Started' }
                ],
                description: 'View real-time updates on your ongoing consulting projects.',
                isLoggedIn: true
            }
        ]
    },
    { 
        id: 'citizens', 
        name: 'Citizens', 
        description: 'Banking and financial services', 
        longDescription: 'Citizens Financial Group, Inc. is one of the nation’s oldest and largest financial institutions, offering a broad range of retail and commercial banking products and services.',
        category: 'Finance', 
        icon: 'Ci', 
        color: 'bg-emerald-700',
        subtleBg: 'bg-[#f0fff4]', // Subtle Citizens Green
        noLogin: false,
        groundingUrl: 'https://www.citizensbank.com',
        mockScreens: [
            { 
                prompt: "@Citizens what are current mortgage rates?", 
                uiType: 'finance',
                items: [
                    { title: '30-Year Fixed', artist: 'Mortgage Rate', value: '6.85% APR' },
                    { title: '15-Year Fixed', artist: 'Mortgage Rate', value: '6.15% APR' }
                ],
                description: 'Check daily public rates without logging in.',
                isLoggedIn: false
            },
            { 
                prompt: "@Citizens show my checking account balance", 
                uiType: 'finance',
                items: [
                    { title: 'Checking (...1234)', artist: 'Available Balance', value: '$4,250.80' }
                ],
                description: 'Securely view your balances after connecting your account.',
                isLoggedIn: true
            },
            { 
                prompt: "@Citizens send $50 to Mom using Zelle", 
                uiType: 'text',
                description: 'Initiate secure transfers directly through chat after authorization.',
                isLoggedIn: true
            }
        ]
    },
    { 
        id: 'ps', 
        name: 'Adobe Photoshop', 
        description: 'Edit, stylize, refine images', 
        longDescription: 'Adobe Photoshop for ChatGPT simplifies photo editing for creators of any skill level, for free.',
        category: 'Featured', 
        icon: 'Ps', 
        color: 'bg-blue-600',
        subtleBg: 'bg-blue-50',
        mockScreens: [
            { 
                prompt: "@Adobe Photoshop blur the background of my photo", 
                uiType: 'image',
                image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=300&fit=crop',
                description: 'Background blur applied! You can adjust the intensity.',
                isLoggedIn: false
            }
        ]
    },
    { 
        id: 'airtable', 
        name: 'Airtable', 
        description: 'Add structured data to ChatGPT', 
        longDescription: 'Connect your workflows and data directly to ChatGPT.',
        category: 'Productivity', 
        icon: 'Ai', 
        color: 'bg-gray-800',
        subtleBg: 'bg-gray-50',
        mockScreens: []
    },
    { 
        id: 'booking', 
        name: 'Booking.com', 
        description: 'Find hotels, homes and more', 
        longDescription: 'The largest selection of hotels, homes, and vacation rentals.',
        category: 'Lifestyle', 
        icon: 'B.', 
        color: 'bg-blue-800',
        subtleBg: 'bg-blue-50',
        mockScreens: []
    }
];

let state = {
    view: 'chat',
    selectedAppId: null as string | null,
    activeChatAppId: null as string | null, 
    isConnectModalOpen: false,
    isSettingsModalOpen: false,
    modalStep: 'options' as 'options' | 'login' | 'success' | 'disconnect_confirm' | 'disconnect_success',
    connectedApps: ['ps', 'infosys', 'citizens'], 
    messages: [] as any[],
    sidebarOpen: true,
    searchQuery: '',
    activeTab: 'Featured',
};

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function navigate(view: string, appId: string | null = null) {
    state.view = view;
    state.selectedAppId = appId;
    state.isSettingsModalOpen = false;
    render();
}
(window as any).navigate = navigate;

function toggleSidebar() {
    state.sidebarOpen = !state.sidebarOpen;
    render();
}
(window as any).toggleSidebar = toggleSidebar;

function openSettings() {
    state.isSettingsModalOpen = true;
    render();
}
(window as any).openSettings = openSettings;

function closeSettings() {
    state.isSettingsModalOpen = false;
    render();
}
(window as any).closeSettings = closeSettings;

function setConnectModal(open: boolean, step: typeof state.modalStep = 'options') {
    state.isConnectModalOpen = open;
    state.modalStep = step;
    render();
}
(window as any).setConnectModal = setConnectModal;

function handleConnect(appId: string) {
    if (!state.connectedApps.includes(appId)) {
        state.connectedApps.push(appId);
    }
    setConnectModal(true, 'success');
}
(window as any).handleConnect = handleConnect;

function handleDisconnect(appId: string) {
    state.connectedApps = state.connectedApps.filter(id => id !== appId);
    if (state.activeChatAppId === appId) state.activeChatAppId = null;
    setConnectModal(true, 'disconnect_success');
}
(window as any).handleDisconnect = handleDisconnect;

function startChatWithApp(appId: string) {
    state.activeChatAppId = appId;
    navigate('chat');
}
(window as any).startChatWithApp = startChatWithApp;

function removeChatApp() {
    state.activeChatAppId = null;
    render();
}
(window as any).removeChatApp = removeChatApp;

function finalizeConnection() {
    setConnectModal(false);
    render();
}
(window as any).finalizeConnection = finalizeConnection;

async function handleSend() {
    const input = document.getElementById('chat-input') as HTMLInputElement;
    if (!input) return;
    const val = input.value.trim();
    if (!val) return;
    
    state.messages.push({ role: 'user', content: val });
    input.value = '';
    
    state.messages.push({ role: 'assistant', content: '...', isHtml: false });
    render();
    
    const activeApp = SAMPLE_APPS.find(a => a.id === state.activeChatAppId);
    let responseText = '';
    let sources: { uri: string, title: string }[] = [];
    let isHtmlResponse = false;

    try {
        let systemPrompt = "";
        let config: any = {};

        if (activeApp && activeApp.groundingUrl) {
            isHtmlResponse = true;
            // Enhanced prompt to force model to use specific URLs found in grounding chunks
            systemPrompt = `You are representing the ${activeApp.name} app. 
            STRICTLY follow these rules:
            1. Use Google Search to find information ONLY from ${activeApp.groundingUrl}.
            2. Be brief, to the point, and professional.
            3. Return your response formatted as a clean "app screen" HTML using Tailwind-like classes.
               Structure: 
               <div class="p-5 ${activeApp.subtleBg} border border-gray-100 rounded-2xl shadow-sm">
                 <h4 class="font-black text-gray-900 mb-3 text-sm tracking-tight">${activeApp.name} Official Response</h4>
                 <div class="text-sm text-gray-700 leading-relaxed mb-5">[Your brief answer here]</div>
                 <div id="app-links" class="flex flex-col gap-2">
                    <!-- You MUST extract the specific URLs of the pages you found this information on from your search results -->
                    <!-- For every page you use as a source, add an <a> tag here -->
                    <!-- Format: <a href="SPECIFIC_PAGE_URL" target="_blank" class="...">Page Title <i data-lucide="external-link" class="..."></i></a> -->
                 </div>
               </div>
            4. IMPORTANT: DO NOT hallucinate, guess, or make up URLs. 
            5. ONLY include links that exist in the search grounding chunks you receive. 
            6. Ensure all <a> tags have target="_blank".
            7. If no specific source page is found, link to the official domain: ${activeApp.groundingUrl}
            
            Current query: ${val}`;
            config.tools = [{ googleSearch: {} }];
        } else {
            systemPrompt = `Answer the user query: ${val}`;
        }

        const result = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: systemPrompt,
            config: config
        });

        responseText = result.text || "No response received.";
        
        // Filter sources strictly to ensure they match the app's authorized domain
        if (activeApp && result.candidates?.[0]?.groundingMetadata?.groundingChunks) {
            const domainKey = activeApp.groundingUrl!.replace('https://', '').replace('www.', '').split('/')[0];
            const chunks = result.candidates[0].groundingMetadata.groundingChunks;
            chunks.forEach((chunk: any) => {
                if (chunk.web && chunk.web.uri.includes(domainKey)) {
                    sources.push({ uri: chunk.web.uri, title: chunk.web.title });
                }
            });
        }
    } catch (error) {
        console.error("Gemini API Error:", error);
        responseText = "An error occurred while connecting to the AI.";
    }

    const lastMsg = state.messages[state.messages.length - 1];
    lastMsg.content = responseText;
    lastMsg.isHtml = isHtmlResponse;
    if (sources.length > 0) lastMsg.sources = sources;
    
    render();

    const chatMessages = document.getElementById('chat-messages');
    if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
}

function render() {
    const main = document.getElementById('main-content');
    if (!main) return;

    if (state.view === 'chat') {
        renderChatView(main);
    } else if (state.view === 'apps') {
        renderAppsView(main);
    } else if (state.view === 'detail') {
        const app = SAMPLE_APPS.find(a => a.id === state.selectedAppId);
        if (app) renderDetailView(main, app);
    }

    if (state.isConnectModalOpen) renderConnectModal();
    else { const modal = document.getElementById('connect-modal-container'); if (modal) modal.remove(); }

    if (state.isSettingsModalOpen) renderSettingsModal();
    else { const modal = document.getElementById('settings-modal-container'); if (modal) modal.remove(); }

    if ((window as any).lucide) (window as any).lucide.createIcons();
    updateSidebarUI();
}

function renderSettingsModal() {
    let modal = document.getElementById('settings-modal-container');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'settings-modal-container';
        modal.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm';
        document.body.appendChild(modal);
    }
    const connectedAppsData = SAMPLE_APPS.filter(app => state.connectedApps.includes(app.id));
    modal.innerHTML = `
        <div class="bg-white w-full max-w-4xl rounded-[24px] overflow-hidden shadow-2xl flex h-[640px] relative">
            <button onclick="closeSettings()" class="absolute top-4 left-4 z-10 p-2 hover:bg-gray-100 rounded-lg text-gray-500"><i data-lucide="x" class="w-5 h-5"></i></button>
            <div class="w-64 bg-gray-50 border-r border-gray-100 flex flex-col p-6 pt-14">
                <nav class="space-y-1">
                    <div class="flex items-center gap-3 p-2.5 rounded-xl text-gray-600 hover:bg-gray-200 cursor-pointer text-sm font-medium"><i data-lucide="settings" class="w-4 h-4"></i> General</div>
                    <div class="flex items-center gap-3 p-2.5 rounded-xl text-black bg-gray-200 cursor-pointer text-sm font-bold shadow-sm"><i data-lucide="grid-2x2" class="w-4 h-4"></i> Apps</div>
                    <div class="flex items-center gap-3 p-2.5 rounded-xl text-gray-600 hover:bg-gray-200 cursor-pointer text-sm font-medium"><i data-lucide="shield" class="w-4 h-4"></i> Security</div>
                </nav>
            </div>
            <div class="flex-1 flex flex-col p-10 overflow-hidden">
                <div class="flex items-center justify-between mb-2"><h2 class="text-xl font-bold text-gray-900">Enabled apps</h2><button onclick="navigate('apps')" class="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-800 hover:bg-gray-50">Add more</button></div>
                <p class="text-sm text-gray-400 mb-8">Manage apps ChatGPT can use.</p>
                <div class="flex-1 overflow-y-auto hide-scrollbar space-y-1">
                    ${connectedAppsData.map(app => `
                        <div onclick="navigate('detail', '${app.id}')" class="flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl cursor-pointer group border border-transparent transition-all">
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 ${app.color} rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm transition-transform group-hover:scale-110">${app.icon}</div>
                                <span class="font-bold text-gray-800">${app.name}</span>
                            </div>
                            <i data-lucide="chevron-right" class="w-5 h-5 text-gray-300 group-hover:text-gray-900 transition-all"></i>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>`;
    (window as any).lucide.createIcons();
}

function renderConnectModal() {
    const app = SAMPLE_APPS.find(a => a.id === state.selectedAppId);
    if (!app) return;
    let modal = document.getElementById('connect-modal-container');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'connect-modal-container';
        modal.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm';
        document.body.appendChild(modal);
    }
    let content = '';
    if (state.modalStep === 'options') {
        content = `<div class="p-8 flex flex-col flex-1"><div class="flex flex-col items-center gap-6 mb-8"><div class="w-16 h-16 ${app.color} rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-xl shrink-0">${app.icon}</div><h2 class="text-2xl font-bold text-center">Use ${app.name} in ChatGPT</h2></div><div class="flex flex-col gap-4 mb-8"><button onclick="handleConnect('${app.id}')" class="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-900 font-bold py-4 rounded-2xl text-lg transition-all active:scale-95">Continue</button>${!app.noLogin ? `<button onclick="setConnectModal(true, 'login')" class="w-full bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-2xl text-lg transition-all active:scale-95">Connect with Login</button>` : ''}</div></div>`;
    } else if (state.modalStep === 'success') {
        content = `<div class="p-12 flex flex-col flex-1 items-center justify-center text-center"><div class="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6"><i data-lucide="check-circle-2" class="w-12 h-12 text-emerald-500"></i></div><h2 class="text-3xl font-bold text-gray-900 mb-2">Connected!</h2><button onclick="finalizeConnection()" class="bg-gray-900 hover:bg-black text-white font-bold py-4 px-12 rounded-2xl mt-10">Back to App Details</button></div>`;
    } else if (state.modalStep === 'disconnect_confirm') {
        content = `<div class="p-12 flex flex-col flex-1 items-center justify-center text-center"><h2 class="text-2xl font-bold mb-4">Disconnect ${app.name}?</h2><div class="flex gap-4 w-full mt-10"><button onclick="setConnectModal(false)" class="flex-1 bg-gray-100 hover:bg-gray-200 font-bold py-4 rounded-xl transition-all">Cancel</button><button onclick="handleDisconnect('${app.id}')" class="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition-all">Disconnect</button></div></div>`;
    } else if (state.modalStep === 'disconnect_success') {
        content = `<div class="p-12 flex flex-col flex-1 items-center justify-center text-center"><h2 class="text-2xl font-bold mb-4">Disconnected</h2><button onclick="finalizeConnection()" class="bg-gray-900 hover:bg-black text-white font-bold py-4 px-12 rounded-2xl mt-8">Got it</button></div>`;
    }
    modal.innerHTML = `<div class="bg-white w-full max-w-lg rounded-[32px] overflow-hidden shadow-2xl relative flex flex-col"><button onclick="setConnectModal(false)" class="absolute top-4 right-4 z-10 p-2 hover:bg-black/5 rounded-full text-gray-400"><i data-lucide="x" class="w-6 h-6"></i></button>${content}</div>`;
    (window as any).lucide.createIcons();
}

function renderDetailView(container: HTMLElement, app: ChatApp) {
    const isConnected = state.connectedApps.includes(app.id);
    container.innerHTML = `
        <div class="h-full bg-white flex flex-col overflow-y-auto hide-scrollbar animate-in fade-in duration-300">
            <div class="px-8 pt-8 pb-4 border-b border-gray-50"><div class="flex items-center gap-2 text-gray-400 text-sm font-medium"><button onclick="navigate('apps')" class="hover:text-black">Apps</button><i data-lucide="chevron-right" class="w-4 h-4"></i><span class="text-gray-900">${app.name}</span></div></div>
            <div class="px-8 pt-12 pb-8 max-w-6xl mx-auto w-full">
                <div class="flex flex-col md:flex-row items-center md:items-start justify-between gap-6 mb-16">
                    <div class="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
                        <div class="w-24 h-24 ${app.color} rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-2xl shrink-0 transition-transform hover:scale-105">${app.icon}</div>
                        <div class="flex flex-col"><h1 class="text-4xl font-bold text-gray-900 mb-2">${app.name}</h1><p class="text-xl text-gray-500 max-w-xl leading-relaxed">${app.description}</p></div>
                    </div>
                    <div class="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                        ${isConnected ? `<button onclick="setConnectModal(true, 'disconnect_confirm')" class="w-full sm:w-auto bg-white border border-gray-200 text-red-600 px-8 py-3 rounded-full font-bold hover:bg-red-50 transition-all active:scale-95">Disconnect</button><button onclick="startChatWithApp('${app.id}')" class="w-full sm:w-auto bg-black text-white px-10 py-3 rounded-full font-bold transition-all shadow-lg active:scale-95">Start chat</button>` : `<button onclick="setConnectModal(true)" class="w-full sm:w-auto bg-black text-white px-10 py-3 rounded-full font-bold transition-all shadow-lg active:scale-95">Connect</button>`}
                    </div>
                </div>
                
                <h3 class="text-2xl font-black mb-8">What you can do</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
                    ${app.mockScreens.map(screen => `
                        <div class="bg-gradient-to-b from-gray-50/50 to-white rounded-[40px] border border-gray-100 shadow-xl overflow-hidden flex flex-col h-[560px] relative">
                            <div class="absolute top-6 right-6 z-10">
                                ${screen.isLoggedIn ? 
                                    `<span class="bg-black text-white text-[9px] font-black uppercase px-2 py-1 rounded-md tracking-widest">Connect Required</span>` : 
                                    `<span class="bg-emerald-100 text-emerald-600 text-[9px] font-black uppercase px-2 py-1 rounded-md tracking-widest">Public</span>`
                                }
                            </div>
                            <div class="p-8 pb-4">
                                <div class="bg-white/90 backdrop-blur p-5 rounded-3xl rounded-tl-none border border-gray-100 shadow-sm">
                                    <p class="text-sm font-bold text-gray-800 leading-snug">
                                        <span class="text-gray-400">@${app.name}</span> ${screen.prompt.replace(`@${app.name} `, '')}
                                    </p>
                                </div>
                            </div>
                            <div class="flex-1 p-8 pt-4 overflow-hidden flex flex-col">
                                ${screen.uiType === 'image' ? `
                                    <div class="relative rounded-2xl overflow-hidden mb-4 shadow-md border border-gray-100 group flex-1">
                                        <img src="${screen.image}" class="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                    </div>
                                    <p class="text-xs text-gray-500 italic mt-2">${screen.description || 'Generated result'}</p>
                                ` : screen.uiType === 'finance' ? `
                                    <div class="space-y-4 flex-1">
                                        ${screen.items?.map(item => `
                                            <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                                                <div class="flex flex-col">
                                                    <span class="text-[10px] text-gray-400 font-black uppercase tracking-widest">${item.artist}</span>
                                                    <span class="text-xl font-black text-gray-900">${item.value}</span>
                                                    <span class="text-xs text-gray-500 mt-1">${item.title}</span>
                                                </div>
                                                <i data-lucide="shield-check" class="w-6 h-6 text-emerald-500"></i>
                                            </div>
                                        `).join('')}
                                        <p class="text-xs text-gray-400 leading-relaxed">${screen.description || ''}</p>
                                    </div>
                                ` : screen.uiType === 'list' ? `
                                    <div class="space-y-3 flex-1 overflow-y-auto hide-scrollbar">
                                        ${screen.items?.map(item => `
                                            <div class="flex items-center justify-between border-b border-gray-50 pb-3">
                                                <div class="flex flex-col">
                                                    <span class="text-sm font-bold text-gray-800">${item.title}</span>
                                                    <span class="text-[10px] text-gray-400 font-medium">${item.artist}</span>
                                                </div>
                                                <span class="text-sm font-black ${item.value.startsWith('+') ? 'text-emerald-600' : 'text-gray-900'}">${item.value}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                ` : `
                                    <div class="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm flex-1 flex flex-col">
                                        <p class="text-sm text-gray-600 leading-relaxed flex-1">${screen.description || 'App content'}</p>
                                        <div class="mt-4 pt-4 border-t border-gray-50 flex items-center gap-2">
                                            <div class="w-2 h-2 rounded-full bg-blue-500"></div>
                                            <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Real-time Grounding</span>
                                        </div>
                                    </div>
                                `}
                            </div>
                        </div>`).join('')}
                </div>
                <div class="max-w-4xl border-t border-gray-100 pt-16 pb-24">
                    <h3 class="text-xl font-black mb-4">About ${app.name}</h3>
                    <p class="text-lg text-gray-500 leading-relaxed">${app.longDescription}</p>
                </div>
            </div>
        </div>`;
    if ((window as any).lucide) (window as any).lucide.createIcons();
}

function updateSidebarUI() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle-btn');
    if (sidebar) sidebar.style.marginLeft = state.sidebarOpen ? '0' : '-260px';
    if (toggleBtn) toggleBtn.style.display = state.sidebarOpen ? 'none' : 'block';
    document.querySelectorAll('.sidebar-btn').forEach(btn => {
        const view = btn.getAttribute('data-view');
        if (view === state.view || (state.view === 'detail' && view === 'apps')) {
            btn.classList.add('bg-white', 'shadow-sm', 'text-black');
            btn.classList.remove('text-gray-600', 'hover:bg-gray-200');
        } else {
            btn.classList.remove('bg-white', 'shadow-sm', 'text-black');
            btn.classList.add('text-gray-600', 'hover:bg-gray-200');
        }
    });
}

function renderChatView(container: HTMLElement) {
    const activeApp = SAMPLE_APPS.find(a => a.id === state.activeChatAppId);
    container.innerHTML = `
        <div class="h-full flex flex-col items-center">
            <div id="chat-messages" class="flex-1 w-full max-w-4xl overflow-y-auto px-4 py-8 hide-scrollbar">
                ${state.messages.length === 0 ? `<div class="h-full flex flex-col items-center justify-center text-center pb-20"><div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-8 border border-gray-100"><img src="https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg" class="w-8 h-8 opacity-20" /></div><h1 class="text-4xl font-semibold text-gray-800 mb-4">How can I help you today?</h1></div>` : state.messages.map(m => `
                    <div class="flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} mb-8">
                        <div class="max-w-[85%] rounded-[24px] px-6 py-4 ${m.role === 'user' ? 'bg-gray-50 text-gray-800' : 'bg-white border border-gray-100 shadow-sm text-gray-800'}">
                            <div class="prose prose-sm max-w-none leading-relaxed">${m.isHtml ? m.content : (m.content === '...' ? '<div class="flex gap-1.5 py-2"><div class="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce"></div><div class="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]"></div><div class="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]"></div></div>' : m.content)}</div>
                            ${m.sources ? `
                                <div class="mt-6 pt-4 border-t border-gray-50">
                                    <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3">Sources from ${activeApp?.name}</p>
                                    <div class="flex flex-wrap gap-2">
                                        ${m.sources.map((s: any) => `<a href="${s.uri}" target="_blank" class="flex items-center gap-1.5 text-[10px] bg-gray-50 text-gray-500 px-2.5 py-1.5 rounded-lg hover:bg-black hover:text-white transition-all truncate max-w-[240px] border border-gray-100"><i data-lucide="link" class="w-3 h-3"></i><span>${s.title || s.uri}</span></a>`).join('')}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>`).join('')}
            </div>
            <div class="w-full max-w-3xl px-4 pb-8">
                <div class="relative bg-white rounded-[32px] border border-gray-200 chat-input-shadow p-2.5 focus-within:border-gray-300 transition-all">
                    <div class="flex items-center gap-2 p-1">
                        <div class="flex items-center gap-2 pl-1"><button id="plus-btn" class="p-2.5 hover:bg-gray-100 rounded-full text-gray-500"><i data-lucide="plus" class="w-5 h-5"></i></button>${activeApp ? `<div class="flex items-center gap-2 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-2xl text-xs font-bold border border-blue-100 animate-in slide-in-from-left-2 duration-300"><div class="w-4 h-4 ${activeApp.color} rounded-md flex items-center justify-center text-[7px] font-black text-white shrink-0">${activeApp.icon}</div><span class="whitespace-nowrap">${activeApp.name}</span><button onclick="removeChatApp()" class="p-1 hover:bg-blue-100 rounded-full shrink-0"><i data-lucide="x" class="w-3 h-3"></i></button></div>` : ''}</div>
                        <input id="chat-input" type="text" placeholder="Ask anything" class="flex-1 bg-transparent border-none focus:ring-0 text-gray-800 placeholder-gray-400 py-3 px-2 text-base outline-none" autocomplete="off" />
                        <div class="flex items-center gap-1.5 pr-1"><button class="p-2.5 hover:bg-gray-100 rounded-full text-gray-400"><i data-lucide="mic" class="w-5 h-5"></i></button><button id="send-btn" class="p-3 bg-black text-white rounded-full active:scale-90"><i data-lucide="waveform" class="w-4 h-4"></i></button></div>
                    </div>
                </div>
            </div>
        </div>`;
    const input = document.getElementById('chat-input') as HTMLInputElement;
    input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSend(); });
    document.getElementById('send-btn')?.addEventListener('click', handleSend);
    document.getElementById('plus-btn')?.addEventListener('click', () => navigate('apps'));
    if ((window as any).lucide) (window as any).lucide.createIcons();
}

function updateAppList() {
    const grid = document.getElementById('app-grid');
    if (!grid) return;
    const filteredApps = SAMPLE_APPS.filter(app => (app.name.toLowerCase().includes(state.searchQuery.toLowerCase()) || app.description.toLowerCase().includes(state.searchQuery.toLowerCase())) && (state.activeTab === 'Featured' || app.category === state.activeTab));
    if (filteredApps.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-20 text-center flex flex-col items-center"><i data-lucide="search-x" class="w-12 h-12 text-gray-200 mb-4"></i><p class="text-gray-400 font-medium">No apps found</p></div>`;
    } else {
        grid.innerHTML = filteredApps.map(app => `
            <div onclick="navigate('detail', '${app.id}')" class="flex items-start justify-between p-5 rounded-[24px] hover:bg-gray-50 cursor-pointer group transition-all border border-transparent active:scale-[0.98]">
                <div class="flex items-center gap-4">
                    <div class="relative">
                        <div class="w-14 h-14 ${app.color} rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-sm transition-transform group-hover:scale-105">${app.icon}</div>
                        ${state.connectedApps.includes(app.id) ? `<div class="absolute -bottom-1 -right-1 bg-white p-0.5 rounded-full shadow-sm"><div class="bg-black text-white p-0.5 rounded-full"><i data-lucide="check" class="w-2 h-2 stroke-[4px]"></i></div></div>` : ''}
                    </div>
                    <div class="flex flex-col">
                        <h3 class="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">${app.name}</h3>
                        <p class="text-sm text-gray-400 leading-relaxed">${app.description}</p>
                    </div>
                </div>
                <i data-lucide="chevron-right" class="w-5 h-5 text-gray-200 group-hover:text-gray-900 group-hover:translate-x-1 transition-all"></i>
            </div>`).join('');
    }
    if ((window as any).lucide) (window as any).lucide.createIcons();
}

function renderAppsView(container: HTMLElement) {
    container.innerHTML = `
        <div class="h-full bg-white flex flex-col overflow-y-auto hide-scrollbar animate-in fade-in duration-300">
            <div class="px-8 pt-12 pb-6 flex flex-col gap-6 max-w-6xl mx-auto w-full">
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <h1 class="text-3xl font-black text-gray-900">Apps</h1>
                        <span class="bg-gray-100 text-gray-400 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-widest uppercase">Beta</span>
                    </div>
                    <div class="relative w-full max-w-sm">
                        <i data-lucide="search" class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"></i>
                        <input id="app-search" type="text" placeholder="Search apps" class="w-full bg-gray-50 border border-gray-100 rounded-full py-3.5 pl-11 pr-4 text-sm outline-none focus:ring-4 focus:ring-black/5 transition-all" />
                    </div>
                </div>
                <p class="text-gray-400 -mt-4">Chat with your favorite apps in ChatGPT</p>
                <div class="relative w-full aspect-[21/9] rounded-[40px] overflow-hidden bg-gradient-to-br from-blue-400 to-indigo-600 group cursor-pointer shadow-xl">
                    <img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1200&h=500&fit=crop" class="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay group-hover:scale-105 transition-transform duration-700" />
                    <div class="absolute inset-0 bg-black/10"></div>
                    <div class="absolute inset-0 p-12 flex flex-col justify-end text-white">
                        <div class="flex items-center gap-2 mb-4 bg-white/20 backdrop-blur w-fit px-4 py-2 rounded-2xl">
                            <span class="font-black text-sm">Ps</span>
                            <span class="text-sm font-bold">@Adobe Photoshop <span class="font-normal opacity-80">add lens blur</span></span>
                        </div>
                        <h2 class="text-5xl font-black mb-4">Edit with Photoshop</h2>
                        <p class="text-xl font-medium opacity-90 mb-8">Edit and enhance images using simple chat commands.</p>
                        <button onclick="navigate('detail', 'ps')" class="bg-black text-white px-8 py-3.5 rounded-2xl font-black text-sm w-fit active:scale-95 transition-all shadow-xl">View</button>
                    </div>
                </div>
                <div class="flex items-center gap-3 mt-8">
                    <button class="px-6 py-3 rounded-full bg-gray-100 text-gray-900 font-bold text-sm">Featured</button>
                    <button class="px-6 py-3 rounded-full text-gray-400 font-bold text-sm hover:text-gray-900 transition-colors">Lifestyle</button>
                    <button class="px-6 py-3 rounded-full text-gray-400 font-bold text-sm hover:text-gray-900 transition-colors">Productivity</button>
                </div>
                <div id="app-grid" class="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 mt-8 pb-20"></div>
            </div>
        </div>`;
    const searchInput = document.getElementById('app-search') as HTMLInputElement;
    if (searchInput) {
        searchInput.value = state.searchQuery;
        searchInput.addEventListener('input', (e) => { state.searchQuery = (e.target as HTMLInputElement).value; updateAppList(); });
    }
    updateAppList();
}

document.addEventListener('DOMContentLoaded', render);
render();
