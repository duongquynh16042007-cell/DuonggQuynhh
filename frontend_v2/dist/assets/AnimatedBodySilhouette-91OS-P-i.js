import{c as g,j as t,m as k}from"./index-BLYuldBg.js";/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=[["path",{d:"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z",key:"icamh8"}],["path",{d:"m14.5 12.5 2-2",key:"inckbg"}],["path",{d:"m11.5 9.5 2-2",key:"fmmyf7"}],["path",{d:"m8.5 6.5 2-2",key:"vc6u1g"}],["path",{d:"m17.5 15.5 2-2",key:"wo5hmg"}]],_=g("Ruler",j),w=({gender:r,measurements:i,activeField:a})=>{const l=i.height_cm>0?i.weight_kg/Math.pow(i.height_cm/100,2):21,h=i.waist_cm||76,x=i.hip_cm||94,d=i.bust_cm||92,m=Math.min(1.22,Math.max(.84,h/76)),y=Math.min(1.2,Math.max(.86,x/94)),c=Math.min(1.2,Math.max(.86,d/92)),e=r==="male"?35*c:29*c,n=(r==="male"?24:20)*m,o=(r==="male"?27:32)*y,f=`
    M 100 44
    C ${100+e*.4} 44, ${100+e} 50, ${100+e} 64
    L ${100+e+10} 122
    L ${100+e+1} 125
    L ${100+e-6} 82
    L ${100+n} 114
    C ${100+o} 128, ${100+o} 145, ${100+o*.85} 158
    L 118 236
    L 107 236
    L 100 162
    L 93 236
    L 82 236
    L ${100-o*.85} 158
    C ${100-o} 145, ${100-o} 128, ${100-n} 114
    L ${100-e+6} 82
    L ${100-e-1} 125
    L ${100-e-10} 122
    L ${100-e} 64
    C ${100-e} 50, ${100-e*.4} 44, 100 44 Z
  `,s=p=>a===p?"#B84572":"rgba(212, 93, 138, 0.42)";return t.jsxs("div",{className:"relative flex flex-col items-center justify-center rounded-3xl bg-[#fce8f0]/75 border border-[#f3d5e1] p-5 overflow-hidden",children:[t.jsx("div",{className:"absolute inset-0 opacity-40 pointer-events-none",style:{backgroundImage:"linear-gradient(to right, #f0c9d8 1px, transparent 1px), linear-gradient(to bottom, #f0c9d8 1px, transparent 1px)",backgroundSize:"20px 20px"}}),t.jsxs("div",{className:"relative z-10 w-full flex items-center justify-between text-xs text-[#7a5b68] mb-2",children:[t.jsxs("span",{className:"font-mono-num uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/85 border border-[#f3d5e1]",children:[r==="male"?"Dáng Nam":"Dáng Nữ"," · Studio Fit"]}),t.jsxs("span",{className:"font-mono-num font-semibold text-[#c94f80] px-2.5 py-1 rounded-full bg-white/85 border border-[#f3d5e1]",children:["BMI ",l.toFixed(1)]})]}),t.jsxs("svg",{viewBox:"0 0 200 255",className:"relative z-10 w-52 h-64",children:[t.jsx("line",{x1:"22",y1:"20",x2:"22",y2:"236",stroke:s("height_cm"),strokeWidth:"1.5",strokeDasharray:"4 3"}),t.jsx("line",{x1:"17",y1:"20",x2:"27",y2:"20",stroke:s("height_cm"),strokeWidth:"1.5"}),t.jsx("line",{x1:"17",y1:"236",x2:"27",y2:"236",stroke:s("height_cm"),strokeWidth:"1.5"}),t.jsxs("text",{x:"12",y:"132",fill:"#9e3b63",fontSize:"9",fontFamily:"JetBrains Mono",transform:"rotate(-90 12 132)",textAnchor:"middle",children:[i.height_cm," cm"]}),t.jsx(k.circle,{cx:"100",cy:"26",r:"13",fill:"#D45D8A",fillOpacity:"0.18",stroke:"#C94F80",strokeWidth:"1.6",animate:{y:[0,-1.5,0]},transition:{duration:4,repeat:1/0,ease:"easeInOut"}}),t.jsx("path",{d:f,fill:"#D45D8A",fillOpacity:"0.15",stroke:"#C94F80",strokeWidth:"1.7",strokeLinejoin:"round",style:{transition:"d 0.35s ease"}}),t.jsxs("g",{children:[t.jsx("line",{x1:100-e+2,y1:"76",x2:100+e-2,y2:"76",stroke:s("bust_cm"),strokeWidth:a==="bust_cm"?2.5:1.4,strokeDasharray:"3 2"}),t.jsx("rect",{x:"148",y:"67",width:"44",height:"17",rx:"8",fill:"white",stroke:s("bust_cm")}),t.jsxs("text",{x:"170",y:"78",textAnchor:"middle",fontSize:"8.5",fontFamily:"JetBrains Mono",fill:"#2e1a22",children:["V1 ",i.bust_cm]})]}),t.jsxs("g",{children:[t.jsx("line",{x1:100-n,y1:"114",x2:100+n,y2:"114",stroke:s("waist_cm"),strokeWidth:a==="waist_cm"?2.5:1.4,strokeDasharray:"3 2"}),t.jsx("rect",{x:"148",y:"105",width:"44",height:"17",rx:"8",fill:"white",stroke:s("waist_cm")}),t.jsxs("text",{x:"170",y:"116",textAnchor:"middle",fontSize:"8.5",fontFamily:"JetBrains Mono",fill:"#2e1a22",children:["V2 ",i.waist_cm]})]}),t.jsxs("g",{children:[t.jsx("line",{x1:100-o,y1:"142",x2:100+o,y2:"142",stroke:s("hip_cm"),strokeWidth:a==="hip_cm"?2.5:1.4,strokeDasharray:"3 2"}),t.jsx("rect",{x:"148",y:"133",width:"44",height:"17",rx:"8",fill:"white",stroke:s("hip_cm")}),t.jsxs("text",{x:"170",y:"144",textAnchor:"middle",fontSize:"8.5",fontFamily:"JetBrains Mono",fill:"#2e1a22",children:["V3 ",i.hip_cm]})]}),i.calf_cm&&t.jsxs("g",{children:[t.jsx("line",{x1:"82",y1:"205",x2:"118",y2:"205",stroke:s("calf_cm"),strokeWidth:a==="calf_cm"?2.4:1.2,strokeDasharray:"2 2"}),t.jsx("rect",{x:"136",y:"196",width:"56",height:"17",rx:"8",fill:"white",stroke:s("calf_cm")}),t.jsxs("text",{x:"164",y:"207.5",textAnchor:"middle",fontSize:"8",fontFamily:"JetBrains Mono",fill:"#2e1a22",children:["Chân ",i.calf_cm,"cm"]})]})]}),t.jsxs("p",{className:"relative z-10 text-xs text-center text-[#7a5b68] mt-1",children:["Form gợi ý:"," ",t.jsx("strong",{className:"text-[#c94f80]",children:l<19?"Relaxed / Layering tôn dáng":l<24.5?"Regular / Smart Tailored":"Straight / Boxy thoáng dáng"})]})]})};export{w as A,_ as R};
