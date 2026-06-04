// this component was just to test the shared componend before using them in the dashboard app
import { ScrollView, View, Text } from 'react-native'
import { Button } from '@ody/shared'


export default function UILibrary() {
    return (
        <Button label="Primary" variant="danger" />
    )
}