import { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";

import { CameraView, CameraType, useCameraPermissions } from "expo-camera";

import { AudioModule } from "expo-audio";

import { StatusBar } from "expo-status-bar";

export default function HomeScreen() {
  const [rollNumber, setRollNumber] = useState("");

  const [isDashcamRunning, setIsDashcamRunning] = useState(false);

  const [facing, setFacing] = useState<CameraType>("back");

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  /* ---------------------------------------
     Start Dashcam
  --------------------------------------- */

  const startDashcam = async () => {
    const cleanedRollNumber = rollNumber.trim();

    if (!cleanedRollNumber) {
      Alert.alert(
        "Roll Number Required",
        "Please enter your roll number before starting the dashcam.",
      );

      return;
    }

    try {
      /* -------------------------
         Camera Permission
      ------------------------- */

      let cameraGranted = cameraPermission?.granted ?? false;

      if (!cameraGranted) {
        const result = await requestCameraPermission();

        cameraGranted = result.granted;
      }

      if (!cameraGranted) {
        Alert.alert(
          "Camera Permission Required",
          "Pocket Dashcam needs access to your camera.",
        );

        return;
      }

      /* -------------------------
         Microphone Permission
      ------------------------- */

      const microphonePermission =
        await AudioModule.requestRecordingPermissionsAsync();

      if (!microphonePermission.granted) {
        Alert.alert(
          "Microphone Permission Required",
          "Pocket Dashcam needs microphone access to capture audio.",
        );

        return;
      }

      /* -------------------------
         Start Camera Session
      ------------------------- */

      setFacing("back");

      setIsDashcamRunning(true);
    } catch (error) {
      console.log("START DASHCAM ERROR:", error);

      Alert.alert("Error", "Unable to start Pocket Dashcam.");
    }
  };

  /* ---------------------------------------
     Stop Dashcam
  --------------------------------------- */

  const stopDashcam = () => {
    setIsDashcamRunning(false);
  };

  /* ---------------------------------------
     Flip Camera
  --------------------------------------- */

  const flipCamera = () => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  /* =======================================
     DASHCAM CAMERA SCREEN
  ======================================= */

  if (isDashcamRunning) {
    return (
      <View style={styles.cameraScreen}>
        <StatusBar style="light" />

        {/* REAL PHONE CAMERA */}

        <CameraView
          style={StyleSheet.absoluteFill}
          facing={facing}
          mode="video"
          onCameraReady={() => {
            console.log("Camera ready");
          }}
          onMountError={(error) => {
            console.log("CAMERA ERROR:", error.message);

            Alert.alert("Camera Error", error.message);
          }}
        />

        {/* Dark overlay */}

        <View style={styles.cameraOverlay}>
          {/* Top Header */}

          <View style={styles.liveHeader}>
            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />

              <Text style={styles.activeText}>CAMERA ACTIVE</Text>
            </View>

            <View style={styles.rollBadge}>
              <Text style={styles.rollBadgeLabel}>ROLL NO</Text>

              <Text style={styles.rollBadgeText}>{rollNumber.trim()}</Text>
            </View>
          </View>

          {/* Camera information */}

          <View style={styles.cameraLabelContainer}>
            <Text style={styles.cameraTypeText}>
              {facing === "back" ? "REAR CAMERA" : "FRONT CAMERA"}
            </Text>
          </View>

          {/* Bottom Controls */}

          <View style={styles.cameraBottom}>
            {/* Status Panel */}

            <View style={styles.cameraStatusCard}>
              <View style={styles.cameraStatusItem}>
                <View style={styles.greenDot} />

                <Text style={styles.cameraStatusLabel}>Camera</Text>

                <Text style={styles.cameraStatusValue}>ACTIVE</Text>
              </View>

              <View style={styles.cameraStatusItem}>
                <View style={styles.greenDot} />

                <Text style={styles.cameraStatusLabel}>Microphone</Text>

                <Text style={styles.cameraStatusValue}>PERMITTED</Text>
              </View>

              <View style={styles.cameraStatusItem}>
                <View style={styles.redDot} />

                <Text style={styles.cameraStatusLabel}>Server</Text>

                <Text style={styles.serverOffline}>NOT CONNECTED</Text>
              </View>
            </View>

            {/* Buttons */}

            <View style={styles.controlRow}>
              <TouchableOpacity
                style={styles.flipButton}
                onPress={flipCamera}
                activeOpacity={0.8}
              >
                <Text style={styles.flipIcon}>↻</Text>

                <Text style={styles.controlButtonText}>FLIP CAMERA</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.stopButton}
                onPress={stopDashcam}
                activeOpacity={0.8}
              >
                <View style={styles.stopSquare} />

                <Text style={styles.controlButtonText}>STOP</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  }

  /* =======================================
     HOME SCREEN
  ======================================= */

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}

          <View style={styles.logoContainer}>
            <View style={styles.cameraBody}>
              <View style={styles.cameraLens}>
                <View style={styles.cameraLensInner} />
              </View>

              <View style={styles.recordLight} />
            </View>
          </View>

          {/* Heading */}

          <Text style={styles.title}>Pocket Dashcam</Text>

          <Text style={styles.subtitle}>Connected mobile dashcam</Text>

          {/* Main Card */}

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Start a new session</Text>

            <Text style={styles.description}>
              Enter your college roll number. Your live stream and recordings
              will be associated with this ID.
            </Text>

            {/* Roll Number */}

            <Text style={styles.inputLabel}>STUDENT ROLL NUMBER</Text>

            <TextInput
              style={styles.input}
              value={rollNumber}
              onChangeText={setRollNumber}
              placeholder="e.g. 23CSE1045"
              placeholderTextColor="#64748B"
              autoCapitalize="characters"
              autoCorrect={false}
            />

            {/* Status */}

            <View style={styles.statusContainer}>
              <StatusItem title="Rear Camera" status="PENDING" type="pending" />

              <StatusItem
                title="Front Camera"
                status="PENDING"
                type="pending"
              />

              <StatusItem title="Microphone" status="PENDING" type="pending" />

              <StatusItem
                title="Server"
                status="NOT CONNECTED"
                type="offline"
              />
            </View>

            {/* Start */}

            <TouchableOpacity
              style={[
                styles.startButton,

                !rollNumber.trim() && styles.startButtonDisabled,
              ]}
              onPress={startDashcam}
              activeOpacity={0.8}
            >
              <View style={styles.buttonDot} />

              <Text style={styles.startButtonText}>START DASHCAM</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}

          <View style={styles.footerContainer}>
            <View style={styles.secureDot} />

            <Text style={styles.footerText}>
              Streams are identified using your roll number
            </Text>
          </View>

          <Text style={styles.versionText}>
            POCKET DASHCAM • ENGINEERING CHALLENGE
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/* =======================================
   STATUS COMPONENT
======================================= */

type StatusItemProps = {
  title: string;
  status: string;

  type: "pending" | "ready" | "offline";
};

function StatusItem({ title, status, type }: StatusItemProps) {
  return (
    <View style={styles.statusRow}>
      <View style={styles.statusLeft}>
        <View
          style={[
            styles.statusDot,

            type === "pending" && styles.yellowDot,

            type === "ready" && styles.greenDot,

            type === "offline" && styles.redDot,
          ]}
        />

        <Text style={styles.statusLabel}>{title}</Text>
      </View>

      <Text
        style={[
          styles.statusText,

          type === "pending" && styles.statusPending,

          type === "ready" && styles.statusReady,

          type === "offline" && styles.statusOffline,
        ]}
      >
        {status}
      </Text>
    </View>
  );
}

/* =======================================
   STYLES
======================================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#070B14",
  },

  keyboardView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingTop: 65,
    paddingBottom: 35,
  },

  /* Logo */

  logoContainer: {
    alignItems: "center",
    marginBottom: 18,
  },

  cameraBody: {
    width: 70,
    height: 55,
    borderRadius: 17,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1E3A8A",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  cameraLens: {
    width: 33,
    height: 33,
    borderRadius: 17,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },

  cameraLensInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#07111F",
  },

  recordLight: {
    position: "absolute",
    right: 8,
    top: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },

  /* Heading */

  title: {
    color: "#FFFFFF",
    fontSize: 31,
    fontWeight: "800",
    textAlign: "center",
  },

  subtitle: {
    color: "#94A3B8",
    fontSize: 14,
    textAlign: "center",
    marginTop: 5,
    marginBottom: 28,
  },

  /* Card */

  card: {
    backgroundColor: "#101722",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#1E293B",
  },

  sectionTitle: {
    color: "#F8FAFC",
    fontSize: 19,
    fontWeight: "700",
  },

  description: {
    color: "#94A3B8",
    lineHeight: 19,
    fontSize: 12,
    marginTop: 6,
    marginBottom: 22,
  },

  inputLabel: {
    color: "#94A3B8",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
  },

  input: {
    height: 52,
    borderRadius: 11,
    backgroundColor: "#070B14",
    borderWidth: 1,
    borderColor: "#263244",
    color: "#FFFFFF",
    paddingHorizontal: 15,
    fontSize: 15,
  },

  /* Home Status */

  statusContainer: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
    paddingTop: 12,
  },

  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 9,
  },

  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 9,
  },

  yellowDot: {
    backgroundColor: "#F59E0B",
  },

  greenDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#22C55E",
    marginRight: 9,
  },

  redDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#EF4444",
    marginRight: 9,
  },

  statusLabel: {
    color: "#CBD5E1",
    fontSize: 13,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },

  statusPending: {
    color: "#F59E0B",
  },

  statusReady: {
    color: "#22C55E",
  },

  statusOffline: {
    color: "#EF4444",
  },

  /* Start Button */

  startButton: {
    height: 55,
    backgroundColor: "#1677FF",
    borderRadius: 12,
    marginTop: 20,

    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  startButtonDisabled: {
    opacity: 0.55,
  },

  buttonDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
    marginRight: 9,
  },

  startButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
    letterSpacing: 0.7,
  },

  /* Footer */

  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  secureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#22C55E",
    marginRight: 7,
  },

  footerText: {
    color: "#64748B",
    fontSize: 10,
  },

  versionText: {
    color: "#334155",
    fontSize: 8,
    textAlign: "center",
    marginTop: 10,
    letterSpacing: 0.8,
  },

  /* =====================================
     CAMERA SCREEN
  ===================================== */

  cameraScreen: {
    flex: 1,
    backgroundColor: "#000000",
  },

  cameraOverlay: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 50,
    paddingBottom: 25,
  },

  /* Camera Top */

  liveHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  activeBadge: {
    backgroundColor: "rgba(0,0,0,0.65)",
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
  },

  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22C55E",
    marginRight: 7,
  },

  activeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },

  rollBadge: {
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },

  rollBadgeLabel: {
    color: "#94A3B8",
    fontSize: 8,
    fontWeight: "700",
  },

  rollBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  /* Camera Type */

  cameraLabelContainer: {
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 15,
  },

  cameraTypeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  /* Bottom */

  cameraBottom: {
    width: "100%",
  },

  cameraStatusCard: {
    backgroundColor: "rgba(7,11,20,0.85)",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 12,
  },

  cameraStatusItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
  },

  cameraStatusLabel: {
    color: "#CBD5E1",
    fontSize: 11,
    flex: 1,
  },

  cameraStatusValue: {
    color: "#22C55E",
    fontSize: 10,
    fontWeight: "800",
  },

  serverOffline: {
    color: "#EF4444",
    fontSize: 10,
    fontWeight: "800",
  },

  controlRow: {
    flexDirection: "row",
    gap: 10,
  },

  flipButton: {
    flex: 1,
    height: 55,
    borderRadius: 12,
    backgroundColor: "rgba(15,23,42,0.92)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  stopButton: {
    flex: 1,
    height: 55,
    borderRadius: 12,
    backgroundColor: "#DC2626",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  flipIcon: {
    color: "#FFFFFF",
    fontSize: 20,
    marginRight: 7,
  },

  stopSquare: {
    width: 10,
    height: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 2,
    marginRight: 8,
  },

  controlButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
});
