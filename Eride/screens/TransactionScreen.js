import React, { Component } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert
} from "react-native";
import { BarCodeScanner } from "expo-barcode-scanner";
import db from "../config";
import firebase from "firebase";

export default class TransactionScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      rideId: "",
      userId: "",
      domState: "normal",
      hasCameraPermissions: null,
      scanned: false,
      rideName: "",
      userName: ""
    };
  }

  // STEP 5 – Camera Permission
  getCameraPermissions = async (domState) => {
    const { status } = await BarCodeScanner.requestPermissionsAsync();

    this.setState({
      hasCameraPermissions: status === "granted",
      domState: domState,
      scanned: false
    });
  };

  // STEP 6 – Handle Scan
  handleBarCodeScanned = ({ type, data }) => {
    const { domState } = this.state;

    if (domState === "rideId") {
      this.setState({
        rideId: data,
        domState: "normal",
        scanned: true
      });
    } else if (domState === "userId") {
      this.setState({
        userId: data,
        domState: "normal",
        scanned: true
      });
    }
  };

  // STEP 9 – Transaction Logic
  handleTransaction = async () => {
    const { rideId, userId } = this.state;

    // STEP 10 – Validation
    if (!rideId) {
      Alert.alert("Error", "Please scan Ride ID");
      return;
    }

    if (!userId) {
      Alert.alert("Error", "Please scan User ID");
      return;
    }

    try {
      // STEP 11 – Get Ride Details
      const rideDoc = await db.collection("rides").doc(rideId).get();

      if (!rideDoc.exists) {
        Alert.alert("Error", "Invalid Ride ID");
        return;
      }

      const rideData = rideDoc.data();

      // STEP 12 – Get User Details
      const userSnapshot = await db
        .collection("users")
        .where("user_id", "==", userId)
        .get();

      if (userSnapshot.empty) {
        Alert.alert("Error", "User not found");
        return;
      }

      let userDocId = "";
      let userData = {};

      userSnapshot.docs.map((doc) => {
        userDocId = doc.id;
        userData = doc.data();
      });

      // STEP 13 – Check Availability
      if (rideData.is_ride_available) {
        this.initiateRideStart(rideId, userId, rideData, userData, userDocId);
      } else {
        this.initiateRideEnd(rideId, userId, rideData, userData, userDocId);
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Something went wrong");
    }
  };

  // STEP 14 – START RIDE
  initiateRideStart = (rideId, userId, rideData, userData, userDocId) => {
    db.collection("transactions").add({
      user_id: userId,
      user_name: userData.user_name,
      ride_id: rideId,
      ride_name: rideData.ride_id,
      date: firebase.firestore.Timestamp.now(),
      type: "start"
    });

    db.collection("rides").doc(rideId).update({
      is_ride_available: false
    });

    db.collection("users").doc(userDocId).update({
      number_of_rides: userData.number_of_rides + 1
    });

    Alert.alert("Success", "Ride Started");

    this.setState({
      rideId: "",
      userId: ""
    });
  };

  // STEP 15 – END RIDE
  initiateRideEnd = (rideId, userId, rideData, userData, userDocId) => {
    db.collection("transactions").add({
      user_id: userId,
      user_name: userData.user_name,
      ride_id: rideId,
      ride_name: rideData.ride_id,
      date: firebase.firestore.Timestamp.now(),
      type: "end"
    });

    db.collection("rides").doc(rideId).update({
      is_ride_available: true
    });

    db.collection("users").doc(userDocId).update({
      number_of_rides: userData.number_of_rides - 1
    });

    Alert.alert("Success", "Ride Ended");

    this.setState({
      rideId: "",
      userId: ""
    });
  };

  render() {
    const { domState, scanned, rideId, userId } = this.state;

    // STEP 16 – Scanner Screen
    if (domState !== "normal") {
      return (
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : this.handleBarCodeScanned}
          style={StyleSheet.absoluteFillObject}
        />
      );
    }

    return (
      <View style={styles.container}>
        <Text style={styles.title}>🚴 E-Rider System</Text>

        {/* Ride ID */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ride ID"
            placeholderTextColor="#aaa"
            value={rideId}
          />
          <TouchableOpacity
            style={styles.button}
            onPress={() => this.getCameraPermissions("rideId")}
          >
            <Text style={styles.buttonText}>Scan</Text>
          </TouchableOpacity>
        </View>

        {/* User ID */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="User ID"
            placeholderTextColor="#aaa"
            value={userId}
          />
          <TouchableOpacity
            style={styles.button}
            onPress={() => this.getCameraPermissions("userId")}
          >
            <Text style={styles.buttonText}>Scan</Text>
          </TouchableOpacity>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={styles.submitButton}
          onPress={this.handleTransaction}
        >
          <Text style={styles.submitText}>Submit</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

// Styling
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1e272e",
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },

  title: {
    fontSize: 26,
    color: "white",
    marginBottom: 40,
    fontWeight: "bold"
  },

  inputContainer: {
    flexDirection: "row",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#00cec9",
    borderRadius: 10,
    overflow: "hidden"
  },

  input: {
    width: 200,
    height: 50,
    color: "white",
    paddingLeft: 10
  },

  button: {
    width: 80,
    backgroundColor: "#00cec9",
    justifyContent: "center",
    alignItems: "center"
  },

  buttonText: {
    color: "white",
    fontWeight: "bold"
  },

  submitButton: {
    marginTop: 20,
    width: 200,
    height: 50,
    backgroundColor: "#0984e3",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10
  },

  submitText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold"
  }
});