#!/bin/bash
# Re-applies iOS patches after `cap sync` overwrites generated files.

set -e

PLUGIN_DIR="ios/capacitor-cordova-ios-plugins/sources/ClevertapCordova"

cat > "$PLUGIN_DIR/Package.swift" << 'EOF'
// swift-tools-version: 5.9
import PackageDescription
let package = Package(
    name: "ClevertapCordova",
    platforms: [.iOS(.v15)],
    products: [
        .library(
            name: "ClevertapCordova",
            targets: ["ClevertapCordova"]
        )
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", from: "8.3.4"),
        .package(url: "https://github.com/CleverTap/clevertap-ios-sdk.git", from: "7.0.0")
    ],
    targets: [
        .target(
            name: "ClevertapCordova",
            dependencies: [
                .product(name: "Cordova", package: "capacitor-swift-pm"),
                .product(name: "CleverTapSDK", package: "clevertap-ios-sdk")
            ],
            path: ".",
            exclude: [
                "AppDelegate+CleverTapPlugin.h",
                "AppDelegate+CleverTapPlugin.m",
                ".swiftpm"
            ],
            publicHeadersPath: ".",
            cSettings: [
                .headerSearchPath("."),
                .define("HAVE_CLEVERTAP")
            ]
        )
    ]
)
EOF

# Create stub forwarding headers so double-quote imports resolve to CleverTapSDK framework
write_stub() {
    echo "#import <CleverTapSDK/$1>" > "$PLUGIN_DIR/$2"
}

write_stub "CleverTap.h"                         "CleverTap.h"
write_stub "CleverTap+Inbox.h"                   "CleverTap+Inbox.h"
write_stub "CleverTapUTMDetail.h"                "CleverTapUTMDetail.h"
write_stub "CleverTapEventDetail.h"              "CleverTapEventDetail.h"
write_stub "CleverTap+DisplayUnit.h"             "CleverTap+DisplayUnit.h"
write_stub "CleverTapSyncDelegate.h"             "CleverTapSyncDelegate.h"
write_stub "CleverTap+FeatureFlags.h"            "CleverTap+FeatureFlags.h"
write_stub "CleverTap+ProductConfig.h"           "CleverTap+ProductConfig.h"
write_stub "CleverTapPushNotificationDelegate.h" "CleverTapPushNotificationDelegate.h"
write_stub "CleverTapInAppNotificationDelegate.h" "CleverTapInAppNotificationDelegate.h"
write_stub "CleverTap+InAppNotifications.h"      "CleverTap+InAppNotifications.h"
write_stub "CleverTap+CTVar.h"                   "CleverTap+CTVar.h"
write_stub "CTVar.h"                             "CTVar.h"
write_stub "CTLocalInApp.h"                      "CTLocalInApp.h"
write_stub "CleverTap+PushPermission.h"          "Clevertap+PushPermission.h"
write_stub "CTTemplateContext.h"                 "CTTemplateContext.h"
write_stub "CTTemplatePresenter.h"               "CTTemplatePresenter.h"
write_stub "CTJsonTemplateProducer.h"            "CTJsonTemplateProducer.h"
write_stub "CTCustomTemplatesManager.h"          "CTCustomTemplatesManager.h"

echo "✓ iOS patches applied"
