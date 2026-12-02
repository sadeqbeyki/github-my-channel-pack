import sherpa_onnx, wave, numpy as np, json, sys, os
a,b=int(sys.argv[1]),int(sys.argv[2])
d='sherpa-onnx-whisper-turbo'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'/turbo-encoder.int8.onnx',decoder=d+'/turbo-decoder.int8.onnx',tokens=d+'/turbo-tokens.txt',language='fa',task='transcribe',num_threads=4)
w=wave.open('/home/claude/rec.wav'); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
SEG=[(0.854,5.518),(6.418,8.390),(8.904,10.116),(10.585,14.053),(14.564,18.308),(18.785,21.201),(21.387,22.194),(22.647,25.714),(26.400,27.466),(27.762,29.680),(30.026,33.195),(33.600,35.251),(35.855,37.859),(38.283,40.598),(40.857,41.627),(42.045,42.838),(43.149,44.518),(44.780,45.46)]
res=json.load(open('asr.json')) if os.path.exists('asr.json') else {}
for i in range(a,b):
    s,e=SEG[i]; st=rec.create_stream(); st.set_option('max_tokens_per_second','16')
    st.accept_waveform(sr,x[int((s-0.2)*sr):int((e+0.25)*sr)]); rec.decode_stream(st)
    res[str(i+1)]=st.result.text; print(i+1,st.result.text,flush=True)
    json.dump(res,open('asr.json','w'),ensure_ascii=False,indent=1)
