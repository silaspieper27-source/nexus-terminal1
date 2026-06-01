import React, {useState, useRef, useEffect} from 'react';
import {View, Text, TextInput, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Alert} from 'react-native';
import {NativeModules, Linking, DeviceEventEmitter} from 'react-native';

const {AppListModule} = NativeModules;

export default function Terminal(){
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [currentAppList, setCurrentAppList] = useState([]);
  const [currentAppListType, setCurrentAppListType] = useState(null); // 'games', 'apps', or null
  const scrollRef = useRef();

  useEffect(()=>{
    // Volume key navigation can be added here with native module
  },[]);

  async function runCommand(cmd){
    const trimmed = cmd.trim();
    if(!trimmed) return;

    // Add command to history
    setHistory(h => [...h, {type: 'cmd', text: trimmed}].slice(-20));
    setInput('');

    // Numeric input - try to launch app if list is displayed
    if(/^[0-9]+$/.test(trimmed) && currentAppList.length > 0){
      const num = parseInt(trimmed, 10);
      if(num > 0 && num <= currentAppList.length){
        const selectedApp = currentAppList[num - 1];
        if(selectedApp && selectedApp.package){
          try{
            if(AppListModule) await AppListModule.launchApp(selectedApp.package);
            setCurrentAppList([]);
            setCurrentAppListType(null);
          }catch(e){
            setHistory(h => [...h, {type: 'output', text: `error launching ${selectedApp.name}`}].slice(-20));
          }
          return;
        }
      }
    }

    // Commands
    if(trimmed === '1'){
      // Show games list
      try{
        const games = AppListModule ? await AppListModule.getInstalledApps(true) : [];
        setCurrentAppList(games);
        setCurrentAppListType('games');
        const listText = games.map((g, i) => `  ${g.index}. ${g.name}`).join('\n');
        setHistory(h => [...h, {type: 'output', text: 'Games installed:\n' + (listText || '(no games found)')}].slice(-20));
      }catch(e){
        setHistory(h => [...h, {type: 'output', text: 'error fetching games'}].slice(-20));
      }
      return;
    }

    if(trimmed === '2'){
      // Show all apps
      try{
        const apps = AppListModule ? await AppListModule.getInstalledApps(false) : [];
        setCurrentAppList(apps);
        setCurrentAppListType('apps');
        const listText = apps.map((a, i) => `  ${a.index}. ${a.name}`).join('\n');
        setHistory(h => [...h, {type: 'output', text: 'Installed apps:\n' + (listText || '(no apps found)')}].slice(-20));
      }catch(e){
        setHistory(h => [...h, {type: 'output', text: 'error fetching apps'}].slice(-20));
      }
      return;
    }

    if(trimmed === '3'){
      // Open settings
      try{
        Linking.openSettings();
      }catch(e){
        setHistory(h => [...h, {type: 'output', text: 'error opening settings'}].slice(-20));
      }
      return;
    }

    if(trimmed === '0'){
      setHistory(h => [...h, {type: 'output', text: 'Power menu:\n  [1] Lock screen\n  [2] Reboot\n  [3] Shutdown\n  [4] Sleep\n  [0] Back'}].slice(-20));
      setCurrentAppList([]);
      setCurrentAppListType(null);
      return;
    }

    // Quick shortcuts
    if(trimmed === '6'){
      if(AppListModule) await AppListModule.launchApp('com.supercell.brawlstars');
      return;
    }
    if(trimmed === '7'){
      if(AppListModule) await AppListModule.launchApp('com.roosterinfo.app');
      return;
    }
    if(trimmed === '8'){
      if(AppListModule) await AppListModule.launchApp('com.whatsapp');
      return;
    }
    if(trimmed === '9'){
      try{
        Linking.openURL('tel:');
      }catch(e){}
      return;
    }

    // Unknown command
    setHistory(h => [...h, {type: 'output', text: 'unknown command'}].slice(-20));
    setCurrentAppList([]);
    setCurrentAppListType(null);
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container} keyboardVerticalOffset={0}>
      <ScrollView style={styles.history} ref={scrollRef} onContentSizeChange={() => scrollRef.current?.scrollToEnd({animated:true})}>
        {history.map((h, i) => (
          <Text key={i} style={styles.text}>
            {h.type === 'cmd' ? `silas@nexus:~$ ${h.text}` : h.text}
          </Text>
        ))}
      </ScrollView>
      <View style={styles.promptRow}>
        <Text style={styles.prompt}>silas@nexus:~$ </Text>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={(e) => runCommand(e.nativeEvent.text)}
          autoFocus={false}
          blurOnSubmit={false}
          placeholder=""
          placeholderTextColor="#fff"
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, padding: 8},
  history: {flex: 1},
  text: {color: '#fff', fontFamily: 'monospace', fontSize: 12, marginVertical: 2},
  promptRow: {flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: '#222', paddingTop: 8},
  prompt: {color: '#fff', fontFamily: 'monospace', fontSize: 12},
  input: {color: '#fff', fontFamily: 'monospace', flex: 1, fontSize: 12}
});
