"""Measured, phase-safe sample edits of the accelerating portions of the four
supplied demo runs. These are NOT separately recorded steady-state engine files.

Each window avoids the actual gear changes, closed-throttle bursts and
stationary limiter. Read the harmonic ridge, compensate its short pitch glide
by varispeed resampling of the existing waveform, then hand the resulting
excerpt to the same circular crossfade importer. No oscillators, synthetic
sound generation, source separation/reconstruction or new recordings.
"""
import numpy as np
from scipy import signal

# Reviewed narrow windows in the original demos; start/end RPM are guides
# to the harmonic comb, not claims about externally measured car tachometers.
WINDOWS={
 'works':[(5.48,5.81,4980,5900),(7.24,7.61,6250,6860),(9.73,10.12,6930,7270)],
 'a3':[(4.46,4.76,4930,6200),(6.48,6.81,6200,6820),(7.00,7.29,7040,7450)],
 'gr':[(4.49,4.75,6800,8240),(6.43,6.76,8200,8910),(9.15,9.57,8550,9150)],
 'i20':[(4.47,4.77,5470,6660),(5.56,5.95,6510,7280),(8.01,8.46,6930,7550)]
}
def measure(x,sr,a,b,low,high):
    # Match all harmonics of the cycle simultaneously. Short-window noise
    # or tyre/exhaust crackle cannot pick a single unrelated tonal peak.
    centers=np.linspace(a+.02,b-.02,17);freq=np.fft.rfftfreq(65536,1/sr)
    proposals=[];quality=[];win=round(sr*.10)
    for t in centers:
        j=round(t*sr)-win//2;y=x[j:j+win].mean(axis=1)
        mag=abs(np.fft.rfft((y-y.mean())*np.hanning(win),65536))
        guess=np.interp(t,[a,b],[low,high])/120
        fs=np.linspace(guess*.89,guess*1.11,181)
        h=np.arange(1,13,dtype=float)
        amps=np.interp((fs[:,None]*h).ravel(),freq,mag).reshape(-1,len(h))
        off=np.interp((fs[:,None]*(h+.5)).ravel(),freq,mag).reshape(-1,len(h))
        # Contrast multiple harmonics while capping the influence of one loud peak.
        weight=h**-.19;scale=max(1e-6,float(np.percentile(mag[(freq>48)&(freq<1000)],65)))
        grid=np.log1p(amps/scale)-.63*np.log1p(off/scale)
        score=grid@weight-2.2*((fs-guess)/guess)**2
        i=np.argmax(score);proposals.append(fs[i]);quality.append(float(score[i]/weight.sum()))
    # Robust linear slope. Don't impose an invented engine pitch curve:
    # use only the dominant measured ridge and report the residual/error.
    p=np.array(proposals);keep=np.ones(len(p),bool)
    for _ in range(3):
        tr=np.polyfit(centers[keep],p[keep],1);fit=np.polyval(tr,centers);res=p-fit
        keep=np.abs(res)<max(1.6,2.5*np.median(abs(res))+1e-6)
    fitted=np.polyval(tr,centers);rpm=float(np.mean(fitted)*120)
    deviation=float(np.median(np.abs(p-fitted)/fitted))
    return tr,rpm,deviation,float(np.mean(quality))
def edit_bands(car,x,sr):
    for index,(a,b,low,high) in enumerate(WINDOWS[car]):
        tr,rpm,dev,quality=measure(x,sr,a,b,low,high)
        if not(0.8*(low+high)/2<rpm<1.2*(low+high)/2) or dev>.05 or quality<.05:
            raise ValueError(f'{car} non-steady source window {a,b,rpm,dev,quality}')
        # Map source time into pitch-stabilized output time. The destination
        # samples are interpolated directly from this supplied source only.
        i,j=round(a*sr),round(b*sr);t=np.arange(i,j)/sr;rate=np.polyval(tr,t)/(rpm/120)
        times=np.r_[0,np.cumsum((rate[1:]+rate[:-1])*.5/sr)]
        target=np.arange(round(times[-1]*sr)+1)/sr
        y=np.column_stack([np.interp(target,times,x[i:j,k]) for k in range(x.shape[1])])
        yield f'derived_power_{round(rpm/100)*100}',round(rpm),y,{
            'excerpt_s':[a,b],'guide_rpm':[low,high],'measured_rpm':round(rpm,2),'pitch_ridge_median_error_pct':round(dev*100,3),
            'pitch_span_ratio':[float(rate.min()),float(rate.max())],'harmonic_contrast':round(quality,3),
            'edit':'varispeed glide compensation and circular overlap from original demo'}
