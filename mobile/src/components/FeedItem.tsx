import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Post } from '../types';

const { width } = Dimensions.get('window');

interface FeedItemProps {
  post: Post;
}

export default function FeedItem({ post }: FeedItemProps) {
  const profile = post.profiles;
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={{ uri: profile?.avatar_url || 'https://via.placeholder.com/40' }}
          style={styles.avatar}
        />
        <View style={styles.headerText}>
          <Text style={styles.username}>{profile?.username || 'Unknown'}</Text>
          <Text style={styles.fullName}>{profile?.full_name || ''}</Text>
        </View>
      </View>
      
      <Image
        source={{ uri: post.image_url }}
        style={styles.image}
        contentFit="cover"
      />
      
      {post.caption && (
        <View style={styles.captionContainer}>
          <Text style={styles.username}>{profile?.username} </Text>
          <Text style={styles.caption}>{post.caption}</Text>
        </View>
      )}
      
      <Text style={styles.timestamp}>
        {new Date(post.created_at).toLocaleDateString()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  headerText: {
    marginLeft: 12,
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
  },
  fullName: {
    fontSize: 12,
    color: '#666',
  },
  image: {
    width: width,
    height: width,
    backgroundColor: '#f0f0f0',
  },
  captionContainer: {
    flexDirection: 'row',
    padding: 12,
  },
  caption: {
    fontSize: 14,
    flex: 1,
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
});

