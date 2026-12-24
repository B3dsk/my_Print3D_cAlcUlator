set -eu
mkdir -p screens
xcrun simctl list devices available -j > devices.json
id=$(python3 - <<'PY'
import json
devices = json.load(open("devices.json"))["devices"]
phones = [(int(runtime.split("iOS-")[1].split("-")[0]), "Pro Max" in d["name"], d["name"],d["udid"]) for runtime,items in devices.items() if "iOS-" in runtime for d in items if d["name"].startswith("iPhone")]
print(max(phones)[-1])
PY
)
xcrun simctl boot "$id" || true
xcodebuild -quiet -project B3D.xcodeproj -scheme B3D -configuration Release -destination "platform=iOS Simulator,id=$id" -derivedDataPath derived CODE_SIGNING_ALLOWED=NO build
xcrun simctl bootstatus "$id" -b
xcrun simctl install "$id" derived/Build/Products/Release-iphonesimulator/B3D.app
bundle=sk.b3d.printstudio
for lang in sk en; do
  xcrun simctl launch "$id" "$bundle" -AppleLanguages "($lang)" -intro2 YES -checkTabs
  dir=$(xcrun simctl get_app_container "$id" "$bundle" data)
  for n in {1..30}; do
    if test -s "$dir/Library/Application Support/tabs.ok"; then break; fi
    sleep 1
  done
  sleep 4
  xcrun simctl io "$id" screenshot "screens/$lang.png"
  test -s "$dir/Library/Application Support/tabs.ok"
  rm "$dir/Library/Application Support/tabs.ok"
  python3 -c 'import json,sys; assert json.load(open(sys.argv[1]))["models"][0]["qty"]==1' "$dir/Library/Application Support/studio-v2.json"
  xcrun simctl terminate "$id" "$bundle"
done
cat > check.swift <<'SWIFT'
import Vision
import Foundation
for lang in ["sk","en"] {
    let path = URL(fileURLWithPath:"screens/"+lang+".png")
    let request = VNRecognizeTextRequest()
    request.usesLanguageCorrection = false
    try VNImageRequestHandler(url:path, options:[:]).perform([request])
    let output = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator:" ")
    print(output)
    let normalized = output.folding(options:[.diacriticInsensitive,.caseInsensitive], locale:Locale(identifier:"en_US"))
    guard normalized.contains(lang == "sk" ? "kalkul" : "estimate"), normalized.contains("model") else { exit(1) }
}
SWIFT
swift check.swift
