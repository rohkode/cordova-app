import React, { useEffect, useState } from "react";
import {
  IonApp,
  IonContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonList,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonSelect,
  IonSelectOption,
  IonToast,
  IonChip,
  IonAccordion,
  IonAccordionGroup,
  IonListHeader,
  IonNote,
} from "@ionic/react";

declare var CleverTap: any;

interface ToastState {
  show: boolean;
  message: string;
  color: "success" | "danger" | "warning" | "primary";
}

const Home: React.FC = () => {
  const [isReady, setIsReady] = useState(false);
  const [toast, setToast] = useState<ToastState>({ show: false, message: "", color: "success" });

  // onUserLogin
  const [identity, setIdentity] = useState("user_001");
  const [name, setName] = useState("Robert De Niro");
  const [email, setEmail] = useState("robert@hollywood.com");
  const [phone, setPhone] = useState("+19876543210");

  // Profile
  const [learningLanguage, setLearningLanguage] = useState("Spanish");
  const [proficiencyLevel, setProficiencyLevel] = useState("Beginner");
  const [subscriptionPlan, setSubscriptionPlan] = useState("Free");
  const [totalXP, setTotalXP] = useState("1250");
  const [streakDays, setStreakDays] = useState("7");
  const [completedLessons, setCompletedLessons] = useState("23");

  // User Properties
  const [xpToAdd, setXpToAdd] = useState("50");
  const [badgeName, setBadgeName] = useState("7-Day Streak");

  // Push Notifications
  const [isPushPermitted, setIsPushPermitted] = useState<boolean | null>(null);
  const [lastPushPayload, setLastPushPayload] = useState<string | null>(null);

  useEffect(() => {
    const onPermissionResponse = (e: any) => {
      setIsPushPermitted(e.accepted);
      showToast(
        e.accepted ? "Push permission granted" : "Push permission denied",
        e.accepted ? "success" : "warning"
      );
    };
    const onPushTapped = (e: any) => {
      const payload = JSON.stringify(e, null, 2);
      setLastPushPayload(payload);
      showToast("Push notification tapped", "primary");
    };

    const onDeviceReady = () => {
      if (typeof CleverTap === "undefined") {
        showToast("CleverTap plugin not found", "danger");
        return;
      }
      CleverTap.notifyDeviceReady();
      CleverTap.createNotificationChannel(
        "CordovaApp",
        "CleverTap Cordova Testing",
        "CT Cordova Testing",
        5,
        true
      );
      CleverTap.setDebugLevel(3);
      CleverTap.setLocation(34.15, -118.20);
      CleverTap.pushInstallReferrer("facebook", "social", "summer_sale")
      CleverTap.enableDeviceNetworkInfoReporting(true);
      CleverTap.registerPush();
      CleverTap.isPushPermissionGranted((granted: boolean) => setIsPushPermitted(granted));

      document.addEventListener("onCleverTapPushPermissionResponseReceived", onPermissionResponse);
      document.addEventListener("onCleverTapPushNotificationTappedWithCustomExtras", onPushTapped);

      setIsReady(true);
    };
    document.addEventListener("deviceready", onDeviceReady);
    return () => {
      document.removeEventListener("deviceready", onDeviceReady);
      document.removeEventListener("onCleverTapPushPermissionResponseReceived", onPermissionResponse);
      document.removeEventListener("onCleverTapPushNotificationTappedWithCustomExtras", onPushTapped);
    };
  }, []);

  const showToast = (message: string, color: ToastState["color"] = "success") =>
    setToast({ show: true, message, color });

  const guard = (): boolean => {
    if (!isReady) { showToast("CleverTap not ready yet", "warning"); return false; }
    return true;
  };

  // ── Actions ──
  const handleOnUserLogin = () => {
    if (!guard()) return;
    CleverTap.onUserLogin({
      Identity: identity,
      Name: name,
      Email: email,
      Phone: phone,
    });
    showToast(`Logged in as ${name}`);
  };

  const handleProfileSet = () => {
    if (!guard()) return;
    CleverTap.profileSet({
      "Learning Language": learningLanguage,
      "Proficiency Level": proficiencyLevel,
      "Subscription Plan": subscriptionPlan,
      "Total XP": parseInt(totalXP),
      "Streak Days": parseInt(streakDays),
      "Completed Lessons": parseInt(completedLessons),
    });
    showToast("Profile updated");
  };

  const handleIncrementXP = () => {
    if (!guard()) return;
    CleverTap.profileIncrementValueBy("Total XP", parseInt(xpToAdd));
    showToast(`+${xpToAdd} XP added`);
  };

  const handleDecrementXP = () => {
    if (!guard()) return;
    CleverTap.profileDecrementValueBy("Total XP", parseInt(xpToAdd));
    showToast(`-${xpToAdd} XP removed`);
  };

  const handleAddBadge = () => {
    if (!guard()) return;
    CleverTap.profileAddMultiValue("Badges Earned", badgeName);
    showToast(`Badge added: ${badgeName}`);
  };

  const handleRemoveBadge = () => {
    if (!guard()) return;
    CleverTap.profileRemoveMultiValue("Badges Earned", badgeName);
    showToast(`Badge removed: ${badgeName}`);
  };

  const fireEvent = (eventName: string, props?: object) => {
    if (!guard()) return;
    if (props) CleverTap.recordEventWithNameAndProps(eventName, props);
    else CleverTap.recordEventWithName(eventName);
    showToast(eventName);
  };

  const handleRegisterPush = () => {
    if (!guard()) return;
    CleverTap.registerPush();
    showToast("Registering for push…");
  };

  const handleDirectPrompt = () => {
    if (!guard()) return;
    CleverTap.promptForPushPermission(true);
  };

  const handlePushPrimer = () => {
    if (!guard()) return;
    CleverTap.promptPushPrimer({
      inAppType: "half-interstitial",
      titleText: "Stay in the loop",
      messageText: "Enable notifications to get lesson reminders and streak alerts.",
      positiveBtnText: "Allow",
      negativeBtnText: "Not now",
      fallbackToSettings: true,
    });
  };

  return (
    <IonApp>
      <IonHeader translucent>
        <IonToolbar>
          <IonTitle>Cordova App</IonTitle>
          <IonChip
            slot="end"
            color={isReady ? "success" : "medium"}
            style={{ marginRight: 12 }}
          >
            <IonLabel>{isReady ? "Ready" : "Connecting…"}</IonLabel>
          </IonChip>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonAccordionGroup multiple value={["login"]}>
          {/* ── User Login ── */}
          <IonAccordion value="login">
            <IonItem slot="header">
              <IonLabel>
                <h2>User Login</h2>
                <IonNote>Identify the user</IonNote>
              </IonLabel>
            </IonItem>
            <div slot="content">
              <IonList lines="inset">
                <IonItem>
                  <IonLabel position="stacked">User ID</IonLabel>
                  <IonInput value={identity} onIonChange={e => setIdentity(e.detail.value!)} />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Name</IonLabel>
                  <IonInput value={name} onIonChange={e => setName(e.detail.value!)} />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Email</IonLabel>
                  <IonInput type="email" value={email} onIonChange={e => setEmail(e.detail.value!)} />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Phone</IonLabel>
                  <IonInput value={phone} onIonChange={e => setPhone(e.detail.value!)} />
                </IonItem>
              </IonList>
              <div style={{ padding: 16 }}>
                <IonButton expand="block" onClick={handleOnUserLogin} disabled={!isReady}>
                  Log In User
                </IonButton>
              </div>
            </div>
          </IonAccordion>

          {/* ── Profile ── */}
          <IonAccordion value="profile">
            <IonItem slot="header">
              <IonLabel>
                <h2>Profile</h2>
                <IonNote>Set learning preferences and stats</IonNote>
              </IonLabel>
            </IonItem>
            <div slot="content">
              <IonList lines="inset">
                <IonItem>
                  <IonLabel position="stacked">Learning Language</IonLabel>
                  <IonSelect value={learningLanguage} onIonChange={e => setLearningLanguage(e.detail.value)}>
                    {["Spanish", "French", "German", "Japanese", "Mandarin", "Hindi"].map(l => (
                      <IonSelectOption key={l} value={l}>{l}</IonSelectOption>
                    ))}
                  </IonSelect>
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Proficiency</IonLabel>
                  <IonSelect value={proficiencyLevel} onIonChange={e => setProficiencyLevel(e.detail.value)}>
                    {["Beginner", "Intermediate", "Advanced", "Fluent"].map(l => (
                      <IonSelectOption key={l} value={l}>{l}</IonSelectOption>
                    ))}
                  </IonSelect>
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Subscription</IonLabel>
                  <IonSelect value={subscriptionPlan} onIonChange={e => setSubscriptionPlan(e.detail.value)}>
                    {["Free", "Pro Monthly", "Pro Annual", "Family"].map(p => (
                      <IonSelectOption key={p} value={p}>{p}</IonSelectOption>
                    ))}
                  </IonSelect>
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Total XP</IonLabel>
                  <IonInput type="number" value={totalXP} onIonChange={e => setTotalXP(e.detail.value!)} />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Streak Days</IonLabel>
                  <IonInput type="number" value={streakDays} onIonChange={e => setStreakDays(e.detail.value!)} />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Completed Lessons</IonLabel>
                  <IonInput type="number" value={completedLessons} onIonChange={e => setCompletedLessons(e.detail.value!)} />
                </IonItem>
              </IonList>
              <div style={{ padding: 16 }}>
                <IonButton expand="block" onClick={handleProfileSet} disabled={!isReady}>
                  Save Profile
                </IonButton>
              </div>
            </div>
          </IonAccordion>

          {/* ── Events ── */}
          <IonAccordion value="events">
            <IonItem slot="header">
              <IonLabel>
                <h2>Events</h2>
                <IonNote>Record user actions</IonNote>
              </IonLabel>
            </IonItem>
            <div slot="content">
              <IonList lines="inset">
                <IonItem button onClick={() => fireEvent("App Opened")} disabled={!isReady} detail>
                  <IonLabel>
                    <h3>App Opened</h3>
                    <IonNote>Track app launch</IonNote>
                  </IonLabel>
                </IonItem>
                <IonItem button onClick={() => fireEvent("Onboarding Completed", {
                  "Selected Language": learningLanguage,
                  "Proficiency Level": proficiencyLevel,
                })} disabled={!isReady} detail>
                  <IonLabel>
                    <h3>Onboarding Completed</h3>
                    <IonNote>User finished setup</IonNote>
                  </IonLabel>
                </IonItem>
                <IonItem button onClick={() => fireEvent("Lesson Started", {
                  "Language": learningLanguage,
                  "Difficulty Level": proficiencyLevel,
                })} disabled={!isReady} detail>
                  <IonLabel>
                    <h3>Lesson Started</h3>
                    <IonNote>User began a lesson</IonNote>
                  </IonLabel>
                </IonItem>
                <IonItem button onClick={() => fireEvent("Lesson Completed", {
                  "Language": learningLanguage,
                  "Score": 85,
                  "XP Earned": parseInt(xpToAdd),
                })} disabled={!isReady} detail>
                  <IonLabel>
                    <h3>Lesson Completed</h3>
                    <IonNote>User finished a lesson</IonNote>
                  </IonLabel>
                </IonItem>
                <IonItem button onClick={() => fireEvent("Quiz Submitted", {
                  "Language": learningLanguage,
                  "Score Percentage": 80,
                })} disabled={!isReady} detail>
                  <IonLabel>
                    <h3>Quiz Submitted</h3>
                    <IonNote>User completed a quiz</IonNote>
                  </IonLabel>
                </IonItem>
                <IonItem button onClick={() => fireEvent("Streak Achieved", {
                  "Streak Days": parseInt(streakDays),
                  "Language": learningLanguage,
                })} disabled={!isReady} detail>
                  <IonLabel>
                    <h3>Streak Achieved</h3>
                    <IonNote>User hit a streak milestone</IonNote>
                  </IonLabel>
                </IonItem>
              </IonList>
            </div>
          </IonAccordion>

          {/* ── User Properties ── */}
          <IonAccordion value="properties">
            <IonItem slot="header">
              <IonLabel>
                <h2>User Properties</h2>
                <IonNote>Increment values & manage badges</IonNote>
              </IonLabel>
            </IonItem>
            <div slot="content">
              <IonList lines="inset">
                <IonListHeader>
                  <IonLabel>XP Counter</IonLabel>
                </IonListHeader>
                <IonItem>
                  <IonLabel position="stacked">Amount</IonLabel>
                  <IonInput type="number" value={xpToAdd} onIonChange={e => setXpToAdd(e.detail.value!)} />
                </IonItem>
              </IonList>
              <div style={{ display: "flex", gap: 8, padding: 16 }}>
                <IonButton expand="block" color="success" onClick={handleIncrementXP} disabled={!isReady} style={{ flex: 1 }}>
                  + Add XP
                </IonButton>
                <IonButton expand="block" color="medium" onClick={handleDecrementXP} disabled={!isReady} style={{ flex: 1 }}>
                  − Remove XP
                </IonButton>
              </div>

              <IonList lines="inset">
                <IonListHeader>
                  <IonLabel>Badges</IonLabel>
                </IonListHeader>
                <IonItem>
                  <IonLabel position="stacked">Badge name</IonLabel>
                  <IonInput value={badgeName} onIonChange={e => setBadgeName(e.detail.value!)} />
                </IonItem>
              </IonList>
              <div style={{ display: "flex", gap: 8, padding: 16 }}>
                <IonButton expand="block" onClick={handleAddBadge} disabled={!isReady} style={{ flex: 1 }}>
                  Add Badge
                </IonButton>
                <IonButton expand="block" color="medium" onClick={handleRemoveBadge} disabled={!isReady} style={{ flex: 1 }}>
                  Remove
                </IonButton>
              </div>
            </div>
          </IonAccordion>

          {/* ── Push Notifications ── */}
          <IonAccordion value="push">
            <IonItem slot="header">
              <IonLabel>
                <h2>Push Notifications</h2>
                <IonNote>Register device and request permission</IonNote>
              </IonLabel>
            </IonItem>
            <div slot="content">
              <IonItem lines="none">
                <IonLabel>Permission</IonLabel>
                <IonChip
                  slot="end"
                  color={
                    isPushPermitted === null
                      ? "medium"
                      : isPushPermitted
                      ? "success"
                      : "danger"
                  }
                >
                  <IonLabel>
                    {isPushPermitted === null
                      ? "Unknown"
                      : isPushPermitted
                      ? "Granted"
                      : "Denied"}
                  </IonLabel>
                </IonChip>
              </IonItem>
              <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
                <IonButton expand="block" onClick={handleRegisterPush} disabled={!isReady}>
                  Register for Push
                </IonButton>
                <IonButton expand="block" color="secondary" onClick={handlePushPrimer} disabled={!isReady}>
                  Show Push Primer
                </IonButton>
                <IonButton expand="block" fill="outline" onClick={handleDirectPrompt} disabled={!isReady}>
                  Direct OS Prompt
                </IonButton>
              </div>
              {lastPushPayload && (
                <div style={{ margin: "0 16px 16px", padding: 12, background: "var(--ion-color-light)", borderRadius: 8 }}>
                  <IonNote>Last tapped payload</IonNote>
                  <pre style={{ fontSize: 11, margin: "8px 0 0", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                    {lastPushPayload}
                  </pre>
                </div>
              )}
            </div>
          </IonAccordion>
        </IonAccordionGroup>

        <div style={{ height: 32 }} />
      </IonContent>

      <IonToast
        isOpen={toast.show}
        message={toast.message}
        color={toast.color}
        duration={2000}
        position="bottom"
        onDidDismiss={() => setToast(t => ({ ...t, show: false }))}
      />
    </IonApp>
  );
};

export default Home;
