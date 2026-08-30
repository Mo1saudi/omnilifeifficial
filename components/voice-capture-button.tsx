import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from "expo-audio";
import * as FileSystem from "expo-file-system/legacy";
import { useEffect, useRef, useState } from "react";
import { Alert, Animated, Platform, Pressable, StyleSheet, Text, View } from "react-native";

type VoiceCaptureButtonProps = {
  isArabic: boolean;
  onCapture: (payload: { base64: string; mimeType: string }) => Promise<void>;
};

function voiceCaptureErrorMessage(error: unknown, isArabic: boolean) {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  if (message.includes("permission") || message.includes("microphone")) {
    return isArabic ? "اسمح بالوصول إلى الميكروفون من إعدادات الهاتف، ثم جرّب مرة أخرى." : "Allow microphone access in your phone settings, then try again.";
  }
  if (message.includes("no speech") || message.includes("no voice recording")) {
    return isArabic ? "لم نسمع كلامًا واضحًا. قرّب الهاتف وتحدث لثانيتين على الأقل." : "No clear speech was detected. Hold the phone closer and speak for at least two seconds.";
  }
  if (message.includes("too large") || message.includes("maximum size")) {
    return isArabic ? "التسجيل طويل جدًا. أرسل طلبًا أقصر من فضلك." : "The recording is too long. Please send a shorter request.";
  }
  if (message.includes("network") || message.includes("fetch") || message.includes("prepare audio")) {
    return isArabic ? "تعذر إرسال التسجيل للخدمة. تأكد من اتصال الإنترنت ثم أعد المحاولة." : "The recording could not reach the service. Check your internet connection and try again.";
  }
  return isArabic ? "تعذر فهم التسجيل الآن. جرّب رسالة أقصر وواضحة." : "The recording could not be understood. Try a shorter, clearer message.";
}

export function VoiceCaptureButton({ isArabic, onCapture }: VoiceCaptureButtonProps) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const [processing, setProcessing] = useState(false);
  const waveBars = useRef(Array.from({ length: 7 }, () => new Animated.Value(0.28))).current;
  const microphonePulse = useRef(new Animated.Value(0)).current;
  const listening = recorderState.isRecording;

  useEffect(() => {
    if (!listening) {
      waveBars.forEach((bar) => { bar.stopAnimation(); bar.setValue(0.28); });
      microphonePulse.stopAnimation();
      microphonePulse.setValue(0);
      return;
    }
    const barsLoop = Animated.parallel(waveBars.map((bar, index) => Animated.loop(Animated.sequence([
      Animated.delay(index % 2 === 0 ? index * 38 : 120 - index * 12),
      Animated.timing(bar, { toValue: index % 3 === 0 ? 1 : 0.78, duration: 260 + index * 24, useNativeDriver: true }),
      Animated.timing(bar, { toValue: 0.26 + (index % 2) * 0.08, duration: 320 + index * 18, useNativeDriver: true }),
    ]))));
    const microphoneLoop = Animated.loop(Animated.sequence([
      Animated.timing(microphonePulse, { toValue: 1, duration: 880, useNativeDriver: true }),
      Animated.timing(microphonePulse, { toValue: 0, duration: 880, useNativeDriver: true }),
    ]));
    barsLoop.start();
    microphoneLoop.start();
    return () => { barsLoop.stop(); microphoneLoop.stop(); };
  }, [listening, microphonePulse, waveBars]);

  const start = async () => {
    if (processing || listening) return;
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(isArabic ? "يلزم إذن الميكروفون" : "Microphone permission needed", isArabic ? "نستخدم الميكروفون فقط لتسجيل طلبك الصوتي ثم تحويله إلى نص." : "The microphone is used only to record and transcribe your voice request.");
        return;
      }
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch (error) {
      Alert.alert(isArabic ? "تعذر بدء التسجيل" : "Could not start recording", voiceCaptureErrorMessage(error, isArabic));
    }
  };

  const stop = async () => {
    if (processing) return;
    try {
      setProcessing(true);
      await recorder.stop();
      if (!recorder.uri) throw new Error("No voice recording was created");
      const base64 = await FileSystem.readAsStringAsync(recorder.uri, { encoding: FileSystem.EncodingType.Base64 });
      if (base64.length < 64) throw new Error("No speech recording was created");
      await onCapture({ base64, mimeType: Platform.OS === "web" ? "audio/webm" : "audio/m4a" });
    } catch (error) {
      Alert.alert(isArabic ? "تعذر معالجة التسجيل" : "Could not process recording", voiceCaptureErrorMessage(error, isArabic));
    } finally {
      setProcessing(false);
    }
  };

  return <View pointerEvents="box-none" style={styles.wrap}>
    {listening ? <View style={styles.listeningCard} accessibilityLiveRegion="polite">
      <View style={styles.recordingStatus}><View style={styles.recordingDot} /><Text style={styles.recordingLabel}>{isArabic ? "الميكروفون يعمل الآن" : "Microphone is active"}</Text></View>
      <View style={styles.waveRow}>{waveBars.map((bar, index) => <Animated.View key={index} style={[styles.wave, { transform: [{ scaleY: bar }] }]} />)}</View>
      <Text style={styles.listeningText}>{isArabic ? "سجّل رسالتك ثم اضغط إرسال" : "Record your message, then tap Send"}</Text>
    </View> : null}
    <Pressable accessibilityRole="button" accessibilityLabel={isArabic ? "إدخال صوتي سريع" : "Quick voice capture"} onPress={() => { void (listening ? stop() : start()); }} onLongPress={() => { if (!listening) void start(); }} style={({ pressed }) => [styles.button, listening && styles.buttonActive, processing && styles.buttonBusy, pressed && styles.pressed]}>
      <View style={styles.iconShell}>
        {listening ? <Animated.View pointerEvents="none" style={[styles.microphonePulse, { opacity: microphonePulse.interpolate({ inputRange: [0, 1], outputRange: [0.42, 0] }), transform: [{ scale: microphonePulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.85] }) }] }]} /> : null}
        <Text style={styles.icon}>{processing ? "…" : listening ? "■" : "🎙"}</Text>
      </View>
      <Text style={styles.label}>{processing ? (isArabic ? "جارٍ الفهم" : "Processing") : listening ? (isArabic ? "إرسال" : "Send") : (isArabic ? "قلها بسرعة" : "Quick capture")}</Text>
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 18, bottom: 104, alignItems: "flex-start", gap: 9, zIndex: 10 },
  button: { minHeight: 52, paddingHorizontal: 15, borderRadius: 26, backgroundColor: "#0D3B54", borderWidth: 1, borderColor: "#38D8FF", shadowColor: "#38D8FF", shadowOpacity: 0.42, shadowRadius: 16, elevation: 8, flexDirection: "row", alignItems: "center", gap: 7 },
  buttonActive: { backgroundColor: "#15526C", borderColor: "#4FE1A8" },
  buttonBusy: { opacity: 0.76 },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  iconShell: { width: 22, height: 22, alignItems: "center", justifyContent: "center" },
  microphonePulse: { position: "absolute", width: 19, height: 19, borderRadius: 10, borderWidth: 1.5, borderColor: "#4FE1A8" },
  icon: { color: "#F2F7FC", fontSize: 18, fontWeight: "900" },
  label: { color: "#F2F7FC", fontSize: 11, fontWeight: "900" },
  listeningCard: { backgroundColor: "#101F33", borderWidth: 1, borderColor: "rgba(79,225,168,0.72)", borderRadius: 16, paddingHorizontal: 14, paddingVertical: 11, gap: 7, minWidth: 190, shadowColor: "#4FE1A8", shadowOpacity: 0.16, shadowRadius: 10, elevation: 5 },
  recordingStatus: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  recordingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#4FE1A8" },
  recordingLabel: { color: "#A7F5D0", fontSize: 10, fontWeight: "900" },
  waveRow: { height: 36, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  wave: { width: 4, height: 34, borderRadius: 4, backgroundColor: "#4FE1A8" },
  listeningText: { color: "#C9D9E8", fontSize: 10, textAlign: "center", fontWeight: "700" },
});
