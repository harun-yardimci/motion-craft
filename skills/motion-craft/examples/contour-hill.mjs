// A teaching model, not a real location. Shift successive level surfaces to make the right slope steeper.
const lines = ["Bir tepeyi eşit yükseklik aralıklarıyla keselim.", "Her katın kenarı aynı yükseklikteki noktaları birleştirir.", "Tepeden bakınca eş yükselti eğrilerini görürüz.", "Sağda çizgiler daha sık, dolayısıyla eğim daha fazla."];
export const size = [1280,720], compat = 1.3;
export const narration = {lang:"tr",text:lines.join(" ")};
export function build(T,{font}) {
  const [,lift,above,slope] = lines.map((s,i)=>i ? T(s) : 0);
  const colors = ["#307567","#57A35D","#9DC849","#F0CC4E","#F98E43","#DE583D"];
  const parts = [], ink = "#1A3443", bg = "#FAF1D5", step = 0.3;
  colors.forEach((color,i) => {
    const r = 2.1-0.305*i, x = i*0.153, y = (i-2.5)*step;
    const liftBy = (i-2.5)*0.255;
    const offset = [0,[[0,0],[lift,liftBy,(above-lift)*0.52],[above,0,(slope-above)*0.8]],0];
    for (const [dy,h,fill] of [[-0.013,step-0.026,color],[0.137,0.026,ink],[0.151,0.007,color]]) {
      const radius = dy>0.14 ? r-0.029 : r;
      parts.push({shape:"cylinder",at:[x,y+dy,0],h,r:radius,scale:[1,1,0.78],offset,color:fill});
    }
  });
  const label = (text,x,y,size,color,extra) => ({type:"text",x,y,text,size,color,font:font.sans,weight:800,fade:0,...extra});
  return {bg,scene:[
    label("Eş yükselti eğrileri",76,83,64,ink,{font:font.display}),
    label("COĞRAFYA   /   3B ŞEMA",1202,87,24,ink,{font:font.mono,anchor:"end"}),
    {type:"model",x:388,y:391,parts,fade:0,size:138,
      orbit:{azimuth:[[0,-32],[0,14,above],[above,0,slope-above]],elevation:[[0,26],[0,10,above],[above,90,slope-above]],
        distance:[[0,9],[0,8.45,above],[above,10,slope-above],[slope,8.7,T.end-slope,"linear"]]}},
    label([[0,"Yandan bakış"],[lift,"Eşit aralıklar"],[above,"Üstten bakış"],[slope,"Sağ yamaç"]],985,242,44,ink,{anchor:"middle"}),
    label([[0,"6 seviye"],[lift,"Her kat 50 m"],[above,"İzohips"],[slope,"Daha dik"]],985,343,57,"#A33422",{anchor:"middle"}),
    label([[0,"Örnek tepe modeli"],[lift,"Düşey aralık sabit"],[above,"Aynı çizgi, aynı yükselti"],[slope,"Çizgiler daha sık"]],985,446,29,ink,{anchor:"middle"}),
    {type:"path",d:"M862 524Q732 530 655 431l31 5m-31 -5l-2 33",fill:"none",stroke:ink,width:6,
      show:[slope,1e9],draw:[[0,0],[slope,1,T.end-slope]],pen:"marker"},
  ]};
}
