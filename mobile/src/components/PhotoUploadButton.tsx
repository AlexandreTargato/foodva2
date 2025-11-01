import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

interface PhotoUploadButtonProps {
  onPress: () => void;
  title: string;
}

export default function PhotoUploadButton({ onPress, title }: PhotoUploadButtonProps) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

