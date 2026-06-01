import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import WifiManager from 'react-native-wifi-reborn';
import {NativeModules} from 'react-native';

const {CpuRamModule} = NativeModules;

export default function InfoBanner(){
  const [cpu, setCpu] = useState('0');
  const [mem, setMem] = useState({used:0,total:0});
  const [battery, setBattery] = useState(0);
  const [ssid, setSsid] = useState('');
  const [ip, setIp] = useState('');
  const [uptime, setUptime] = useState('0d 0h 0m');
  const [time, setTime] = useState(new Date());

  useEffect(()=>{
    let mounted = true;

    async function updateInfo(){
      try{
        if(!mounted) return;
        if(CpuRamModule && CpuRamModule.getCpuUsage){
          const usage = await CpuRamModule.getCpuUsage();
          setCpu(Math.round(usage).toString());
        }
        if(CpuRamModule && CpuRamModule.getMemInfo){
          const m = await CpuRamModule.getMemInfo();
          setMem(m);
        }
        const batt = await DeviceInfo.getBatteryLevel();
        if(mounted) setBattery(Math.round(batt * 100));

        try{
          const ss = await WifiManager.getCurrentWifiSSID();
          if(mounted) setSsid(ss || '');
        }catch(e){
          if(mounted) setSsid('');
        }

        const ipAddr = await DeviceInfo.getIpAddress();
        if(mounted) setIp(ipAddr || '');

        const bootTime = await DeviceInfo.getBootTime();
        const secondsUp = Math.max(0, Math.floor(Date.now() / 1000 - bootTime));
        const days = Math.floor(secondsUp / 86400);
        const hours = Math.floor((secondsUp % 86400) / 3600);
        const mins = Math.floor((secondsUp % 3600) / 60);
        if(mounted) setUptime(`${days}d ${hours}h ${mins}m`);

        if(mounted) setTime(new Date());
      }catch(e){
        // ignore runtime load errors
      }
    }

    updateInfo();
    const iv = setInterval(updateInfo, 1000);
    return ()=>{
      mounted = false;
      clearInterval(iv);
    };
  },[]);

  return (
    <View style={styles.container}>
      <Text style={styles.line}>CPU: {cpu}% | RAM: { (mem.used/1024/1024/1024).toFixed(2) }/{ (mem.total/1024/1024/1024).toFixed(2) } GB | BAT: {battery}% | WiFi: {ssid} | IP: {ip}</Text>
      <Text style={styles.line}>Uptime: {uptime} | {time.toLocaleString()}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {padding:8, borderBottomWidth:1, borderColor:'#222'},
  line: {color:'#fff', fontFamily:'monospace'}
});
