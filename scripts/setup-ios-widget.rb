#!/usr/bin/env ruby
# Configure l'extension native WidgetKit (NojiFlowWidget) et le pont Swift dans ios/App/App.xcodeproj

require 'fileutils'
require 'xcodeproj'

root = File.expand_path('..', __dir__)
ios_app_dir = File.join(root, 'ios', 'App')
proj_path = File.join(ios_app_dir, 'App.xcodeproj')
abort("Projet Xcode introuvable : #{proj_path}") unless File.exist?(proj_path)

# 1. Copier les fichiers Swift, entitlements et Info.plist
app_src_dir = File.join(ios_app_dir, 'App')
widget_dir = File.join(ios_app_dir, 'NojiFlowWidget')
FileUtils.mkdir_p(widget_dir)

FileUtils.cp(File.join(root, 'native', 'ios', 'WidgetBridge.swift'), File.join(app_src_dir, 'WidgetBridge.swift'))
FileUtils.cp(File.join(root, 'native', 'ios', 'App.entitlements'), File.join(app_src_dir, 'App.entitlements'))
notif_wav_src = File.join(root, 'native', 'ios', 'nojiflow_notif.wav')
FileUtils.cp(notif_wav_src, File.join(app_src_dir, 'nojiflow_notif.wav')) if File.exist?(notif_wav_src)
FileUtils.cp(File.join(root, 'native', 'ios', 'NojiFlowWidget', 'NojiFlowWidget.swift'), File.join(widget_dir, 'NojiFlowWidget.swift'))
FileUtils.cp(File.join(root, 'native', 'ios', 'NojiFlowWidget', 'NojiFlowWidget.entitlements'), File.join(widget_dir, 'NojiFlowWidget.entitlements'))
FileUtils.cp(File.join(root, 'native', 'ios', 'NojiFlowWidget', 'Info.plist'), File.join(widget_dir, 'Info.plist'))
MOMIJI_PNGS = %w[momiji_encourage.png momiji_dodo.png momiji_fier.png]
MOMIJI_PNGS.each { |png| FileUtils.cp(File.join(root, 'native', 'ios', 'NojiFlowWidget', png), File.join(widget_dir, png)) }

# Synchroniser la version du widget sur celle de l'app principale (exigence Apple)
app_plist = File.join(app_src_dir, 'Info.plist')
widget_plist = File.join(widget_dir, 'Info.plist')
short_ver = `/usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" "#{app_plist}" 2>/dev/null`.strip
bundle_ver = `/usr/libexec/PlistBuddy -c "Print :CFBundleVersion" "#{app_plist}" 2>/dev/null`.strip
short_ver = '1.0' if short_ver.empty? || short_ver.include?('$(')
bundle_ver = '1' if bundle_ver.empty? || bundle_ver.include?('$(')
system('/usr/libexec/PlistBuddy', '-c', "Set :CFBundleShortVersionString #{short_ver}", widget_plist)
system('/usr/libexec/PlistBuddy', '-c', "Set :CFBundleVersion #{bundle_ver}", widget_plist)

# 2. Ouvrir App.xcodeproj et configurer le target principal + le target NojiFlowWidget
project = Xcodeproj::Project.open(proj_path)
app_target = project.targets.find { |t| t.name == 'App' } || project.targets.first
app_group = project.main_group.find_subpath('App', true)

# Ajouter WidgetBridge.swift au target App
unless app_group.files.any? { |f| f.path == 'WidgetBridge.swift' }
  bridge_ref = app_group.new_file('WidgetBridge.swift')
  app_target.source_build_phase.add_file_reference(bridge_ref)
end

# Ajouter App.entitlements et le son de notification WAV au groupe App
unless app_group.files.any? { |f| f.path == 'App.entitlements' }
  app_group.new_file('App.entitlements')
end
if File.exist?(File.join(app_src_dir, 'nojiflow_notif.wav')) && !app_group.files.any? { |f| f.path == 'nojiflow_notif.wav' }
  wav_ref = app_group.new_file('nojiflow_notif.wav')
  app_target.resources_build_phase.add_file_reference(wav_ref)
end

app_bundle_id = nil
app_target.build_configurations.each do |config|
  config.build_settings['CODE_SIGN_ENTITLEMENTS'] = 'App/App.entitlements'
  app_bundle_id ||= config.build_settings['PRODUCT_BUNDLE_IDENTIFIER']
end
app_bundle_id = 'com.nojiflow.app' if app_bundle_id.nil? || app_bundle_id.empty?

# Créer le target d'extension WidgetKit s'il n'existe pas déjà
widget_target = project.targets.find { |t| t.name == 'NojiFlowWidget' }
unless widget_target
  widget_target = project.new_target(:app_extension, 'NojiFlowWidget', :ios, '17.0')
end

widget_group = project.main_group.find_subpath('NojiFlowWidget', true)
widget_group.set_source_tree('<group>')
widget_group.set_path('NojiFlowWidget')

unless widget_group.files.any? { |f| f.path == 'NojiFlowWidget.swift' }
  swift_ref = widget_group.new_file('NojiFlowWidget.swift')
  widget_target.source_build_phase.add_file_reference(swift_ref)
end
unless widget_group.files.any? { |f| f.path == 'Info.plist' }
  widget_group.new_file('Info.plist')
end
# Images de Momiji dans le bundle du widget
MOMIJI_PNGS.each do |png|
  next if widget_group.files.any? { |f| f.path == png }
  png_ref = widget_group.new_file(png)
  widget_target.resources_build_phase.add_file_reference(png_ref)
end
unless widget_group.files.any? { |f| f.path == 'NojiFlowWidget.entitlements' }
  widget_group.new_file('NojiFlowWidget.entitlements')
end

widget_target.build_configurations.each do |config|
  bs = config.build_settings
  bs['PRODUCT_BUNDLE_IDENTIFIER'] = "#{app_bundle_id}.widget"
  bs['INFOPLIST_FILE'] = 'NojiFlowWidget/Info.plist'
  bs['CODE_SIGN_ENTITLEMENTS'] = 'NojiFlowWidget/NojiFlowWidget.entitlements'
  bs['SWIFT_VERSION'] = '5.0'
  bs['IPHONEOS_DEPLOYMENT_TARGET'] = '17.0'
  bs['TARGETED_DEVICE_FAMILY'] = '1,2'
  bs['SKIP_INSTALL'] = 'YES'
  bs['GENERATE_INFOPLIST_FILE'] = 'NO'
  bs['LD_RUNPATH_SEARCH_PATHS'] = ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks']
  bs['MARKETING_VERSION'] = short_ver
  bs['CURRENT_PROJECT_VERSION'] = bundle_ver
  bs['PRODUCT_NAME'] = '$(TARGET_NAME)'
  bs['APPLICATION_EXTENSION_API_ONLY'] = 'YES'
  bs['CODE_SIGN_STYLE'] = 'Automatic'
end

# Lier WidgetKit, SwiftUI et AppIntents
%w[WidgetKit SwiftUI AppIntents].each do |fw|
  unless widget_target.frameworks_build_phase.files_references.any? { |r| r.name == "#{fw}.framework" || r.path&.end_with?("#{fw}.framework") }
    widget_target.add_system_framework(fw)
  end
end

# Dépendance + intégration dans PlugIns de l'application principale
app_target.add_dependency(widget_target)

embed_phase = app_target.copy_files_build_phases.find { |p| p.name == 'Embed Foundation Extensions' || p.dst_subfolder_spec == '13' }
unless embed_phase
  embed_phase = app_target.new_copy_files_build_phase('Embed Foundation Extensions')
  embed_phase.dst_subfolder_spec = '13' # PlugIns
  embed_phase.dst_path = ''
end

unless embed_phase.files_references.include?(widget_target.product_reference)
  build_file = embed_phase.add_file_reference(widget_target.product_reference, true)
  build_file.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
end

project.save

# 3. Brancher NojiWidgetBridge dans AppDelegate.swift
app_delegate = File.join(app_src_dir, 'AppDelegate.swift')
s = File.read(app_delegate)

unless s.include?('NojiWidgetBridge.shared.attach')
  s = s.sub(
    'didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {',
    "didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {\n        NojiWidgetBridge.shared.attach(to: self.window?.rootViewController)"
  )
end

if s.include?('func applicationDidBecomeActive(_ application: UIApplication) {') && !s.include?('NojiWidgetBridge.shared.attach(to: self.window?.rootViewController)\n    }')
  s = s.sub(
    'func applicationDidBecomeActive(_ application: UIApplication) {',
    "func applicationDidBecomeActive(_ application: UIApplication) {\n        NojiWidgetBridge.shared.attach(to: self.window?.rootViewController)"
  )
end

unless s.include?('NojiWidgetBridge.shared.handleDeepLink')
  s = s.sub(
    'return ApplicationDelegateProxy.shared.application(app, open: url, options: options)',
    "_ = NojiWidgetBridge.shared.handleDeepLink(url, rootViewController: self.window?.rootViewController)\n        return ApplicationDelegateProxy.shared.application(app, open: url, options: options)"
  )
end

File.write(app_delegate, s)

# 4. Brancher NojiBridgeViewController dans Main.storyboard pour enregistrer NojiWidgetPlugin avant le chargement WebView
storyboard_path = File.join(app_src_dir, 'Base.lproj', 'Main.storyboard')
if File.exist?(storyboard_path)
  sb = File.read(storyboard_path)
  if sb.include?('customClass="CAPBridgeViewController" customModule="Capacitor"')
    sb = sb.sub(
      'customClass="CAPBridgeViewController" customModule="Capacitor"',
      'customClass="NojiBridgeViewController" customModule="App"'
    )
    File.write(storyboard_path, sb)
  end
end

puts "Widget iOS NojiFlowWidget configuré avec succès (#{app_bundle_id}.widget, v#{short_ver})."
