// In sync with the physical pantograph and rain-particle contact envelope.
float wiperSoftMin(float a,float b,float k){
 float h=max(k-abs(a-b),0.)/k;
 return min(a,b)-.25*k*h*h;
}
float wiperExtension(float a){
 float s=sin(a),cs=cos(a);
 float header=(.695-.115*s*s)/max(.001,cs);
 float pillar=(s<0.?.755:.636)/max(.001,abs(s));
 return wiperSoftMin(wiperSoftMin(header,pillar,.035),.804,.026)-.626;
}
