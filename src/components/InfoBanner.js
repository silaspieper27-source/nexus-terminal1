import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import DeviceInfo from 'react-native-device-info';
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
    const iv = setInterval(async ()=>{
      try{
        if(CpuRamModule && CpuRamModule.getCpuUsage){
          const usage = await CpuRamModule.getCpuUsage();
          setCpu(Math.round(usage).toString());
        }
        if(CpuRamModule && CpuRamModule.getMemInfo){
          const m = await CpuRamModule.getMemInfo();
          setMem(m);
        }
        const batt = await DeviceInfo.getBatteryLevel();
        setBattery(Math.round(batt * 100));
        const ss = await DeviceInfo.getCarrier(); // placeholder for SSID - native wifi module recommended
        setSsid(ss || '');
        const ipAddr = await DeviceInfo.getIpAddress();
        setIp(ipAddr || '');
        // uptime
        const up = Math.floor((Date.now()/1000 - DeviceInfo.getBootTimeSync())/60);
        const days = Math.floor(up/1440);
        const hours = Math.floor((up%1440)/60);
        const mins = up%60;
        setUptime(`${days}d ${hours}h ${mins}m`);
        setTime(new Date());
      }catch(e){
        // ignore
      }
    },1000);
    return ()=>clearInterval(iv);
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
