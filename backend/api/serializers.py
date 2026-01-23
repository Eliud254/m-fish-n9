from rest_framework import serializers

# We'll add our serializers here later
class ExampleSerializer(serializers.Serializer):
    """Example serializer for demonstration"""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(max_length=100)
    description = serializers.CharField(required=False, allow_blank=True)
