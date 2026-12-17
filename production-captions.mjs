// ASS screen-space caption layout. Font is rendered by libass, independently of 3D lighting.
const time=f=>{const cs=Math.round(f*100/24);return Math.floor(cs/360000)+':'+String(Math.floor(cs/6000)%60).padStart(2,'0')+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0');};
function clean(s){return String(s).replace(/[{}\\]/g,'').replace(/[\r\n]+/g,' ').trim();}
export function captionFile(meta){
 const size=Math.round(meta.height*.052),margin=Math.round(meta.height*.075),side=Math.round(meta.width*.075);
 const lines=meta.scenes.filter(s=>clean(s.line)).map(s=>'Dialogue: 0,'+time(s.start)+','+time(s.end)+',Cartoon,,0,0,0,,'+clean(s.line));
 return ['[Script Info]','ScriptType: v4.00+','PlayResX: '+meta.width,'PlayResY: '+meta.height,'WrapStyle: 0','ScaledBorderAndShadow: yes','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding','Style: Cartoon,Arial,'+size+',&H00FFFFFF,&H00FFFFFF,&H18110D09,&H18110D09,-1,0,0,0,100,100,0,0,3,'+Math.max(5,Math.round(meta.height*.009))+',0,2,'+side+','+side+','+margin+',1','','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',...lines,''].join('\n');
}
