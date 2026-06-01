import React, {useEffect, useRef} from 'react';
import {View, Animated, StyleSheet} from 'react-native';

const BAR_COUNT = 6;

export default function BootAnimation({onComplete}){
  const anims = useRef(Array.from({length: BAR_COUNT}, () => new Animated.Value(0))).current;

  useEffect(()=>{
    const animations = anims.map((anim, i) =>
      Animated.timing(anim, {toValue: 1, duration: 300, delay: i * 300, useNativeDriver: false})
    );
    Animated.sequence([Animated.stagger(100, animations)]).start(()=>{
      Animated.timing(new Animated.Value(0), {toValue:0,duration:0}).start(()=>onComplete && onComplete());
    });
  },[]);

  return (
    <View style={styles.container}>
      {anims.map((a, i) => {
        const width = a.interpolate({inputRange:[0,1],outputRange:[20 + i*40, 40 + i*80]});
        return (
          <Animated.View key={i} style={[styles.bar, {width}]}/>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {flex:1, justifyContent:'center', alignItems:'center', backgroundColor:'#000'},
  bar: {height:18, borderWidth:1, borderColor:'#fff', marginVertical:6, backgroundColor:'#000'}
});
