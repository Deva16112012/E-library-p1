import React, { Component } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList
} from "react-native";
import { ListItem, Icon } from "react-native-elements";
import db from "../config";

export default class SearchScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      allTransactions: [],
      lastVisibleTransaction: null,
      searchText: ""
    };
  }

  componentDidMount() {
    this.getTransactions();
  }

  // STEP 5 – Load Initial Data
  getTransactions = async () => {
    const snapshot = await db
      .collection("transactions")
      .orderBy("date", "desc")
      .limit(10)
      .get();

    let transactions = snapshot.docs.map((doc) => doc.data());

    this.setState({
      allTransactions: transactions,
      lastVisibleTransaction: snapshot.docs[snapshot.docs.length - 1]
    });
  };

  // STEP 8–10 – Handle Search
  handleSearch = async () => {
    const { searchText } = this.state;
    const text = searchText.toUpperCase();

    if (text === "") {
      this.getTransactions();
      return;
    }

    let query;

    if (text.startsWith("R")) {
      query = db
        .collection("transactions")
        .where("ride_id", "==", text);
    } else if (text.startsWith("U")) {
      query = db
        .collection("transactions")
        .where("user_id", "==", text);
    } else {
      return;
    }

    const snapshot = await query
      .orderBy("date", "desc")
      .limit(10)
      .get();

    let transactions = snapshot.docs.map((doc) => doc.data());

    this.setState({
      allTransactions: transactions,
      lastVisibleTransaction: snapshot.docs[snapshot.docs.length - 1]
    });
  };

  // STEP 13 – Pagination
  fetchMoreTransactions = async () => {
    const { lastVisibleTransaction, allTransactions, searchText } = this.state;

    if (!lastVisibleTransaction) return;

    let query;

    const text = searchText.toUpperCase();

    if (text === "") {
      query = db.collection("transactions");
    } else if (text.startsWith("R")) {
      query = db
        .collection("transactions")
        .where("ride_id", "==", text);
    } else if (text.startsWith("U")) {
      query = db
        .collection("transactions")
        .where("user_id", "==", text);
    }

    const snapshot = await query
      .orderBy("date", "desc")
      .startAfter(lastVisibleTransaction)
      .limit(10)
      .get();

    let newTransactions = snapshot.docs.map((doc) => doc.data());

    this.setState({
      allTransactions: [...allTransactions, ...newTransactions],
      lastVisibleTransaction: snapshot.docs[snapshot.docs.length - 1]
    });
  };

  // STEP 11 – Render Item
  renderItem = ({ item }) => {
    return (
      <ListItem bottomDivider>
        <Icon
          name={item.type === "start" ? "play" : "stop"}
          type="font-awesome"
          color={item.type === "start" ? "green" : "red"}
        />
        <ListItem.Content>
          <ListItem.Title>
            {item.ride_name} ({item.ride_id})
          </ListItem.Title>
          <ListItem.Subtitle>
            {item.user_name} ({item.user_id})
          </ListItem.Subtitle>
          <Text>
            {item.type === "start" ? "Started" : "Ended"} |{" "}
            {new Date(item.date.seconds * 1000).toLocaleString()}
          </Text>
        </ListItem.Content>
      </ListItem>
    );
  };

  render() {
    return (
      <View style={styles.container}>
        {/* STEP 6 – Input */}
        <TextInput
          style={styles.input}
          placeholder="Enter Ride ID or User ID"
          placeholderTextColor="#aaa"
          value={this.state.searchText}
          onChangeText={(text) => this.setState({ searchText: text })}
        />

        {/* STEP 7 – Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={this.handleSearch}
        >
          <Text style={styles.buttonText}>Search</Text>
        </TouchableOpacity>

        {/* STEP 11 – List */}
        <FlatList
          data={this.state.allTransactions}
          keyExtractor={(item, index) => index.toString()}
          renderItem={this.renderItem}
          onEndReached={this.fetchMoreTransactions}
          onEndReachedThreshold={0.5}
        />
      </View>
    );
  }
}

// Styling
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1e272e",
    padding: 10
  },

  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#00cec9",
    borderRadius: 10,
    paddingLeft: 10,
    color: "white",
    marginBottom: 10
  },

  button: {
    height: 50,
    backgroundColor: "#0984e3",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginBottom: 10
  },

  buttonText: {
    color: "white",
    fontWeight: "bold"
  }
});